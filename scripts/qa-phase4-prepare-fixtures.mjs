/**
 * Local-only Phase 4 QA fixtures (Option A). Idempotent; removes only QA-P4-* tagged rows.
 * Usage: node scripts/qa-phase4-prepare-fixtures.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CustomerRole,
  InvoiceStatus,
  OrderStatus,
  EnrollmentStatus,
  PlatformCapability,
  CapabilityStatus,
  StoreOrderStatus,
  UserRole,
  PrismaClient,
} from "@prisma/client";
import { hashPassword } from "../src/lib/crypto.ts";

const prisma = new PrismaClient();
const TAG = "QA-P4";
const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

function assertLocalDatabase() {
  const url = process.env.DATABASE_URL ?? "";
  const lower = url.toLowerCase();
  const local =
    lower.includes("localhost") ||
    lower.includes("127.0.0.1") ||
    lower.includes("host.docker.internal");
  if (!local) {
    throw new Error(`DATABASE_URL does not look local — refused. (${url.split("@")[1]?.split("/")[0] ?? "unknown"})`);
  }
  if (/neon\.tech|supabase|vercel|amazonaws\.com|rds\./i.test(url)) {
    throw new Error("DATABASE_URL matches a remote host pattern — refused.");
  }
}

async function upsertPasswordRotateUser(academyId, devPasswordHash) {
  const email = "qa-password-rotate@veyomint.local";
  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name: "QA Password Rotate (disposable)",
      role: UserRole.USER,
      customerRole: CustomerRole.STUDENT,
      passwordHash: devPasswordHash,
      isActive: true,
      emailVerifiedAt: new Date(),
    },
    create: {
      email,
      name: "QA Password Rotate (disposable)",
      role: UserRole.USER,
      customerRole: CustomerRole.STUDENT,
      passwordHash: devPasswordHash,
      isActive: true,
      emailVerifiedAt: new Date(),
    },
    select: { id: true, email: true },
  });
  await prisma.userCapability.upsert({
    where: { userId_capability: { userId: user.id, capability: PlatformCapability.STUDENT } },
    create: { userId: user.id, capability: PlatformCapability.STUDENT, status: CapabilityStatus.ACTIVE, activatedAt: new Date() },
    update: { status: CapabilityStatus.ACTIVE },
  });
  return user;
}

async function cleanupPriorFixtures() {
  const invNumbers = { startsWith: `${TAG}-INV-` };
  await prisma.feeInvoice.deleteMany({ where: { invoiceNumber: invNumbers } });
  await prisma.order.deleteMany({ where: { idempotencyKey: { startsWith: "qa-p4-fix-" } } });
  await prisma.assetLicense.deleteMany({ where: { licenseCode: { startsWith: `${TAG}-LIC-` } } });
  await prisma.storeOrderItem.deleteMany({
    where: { order: { idempotencyKey: { startsWith: "qa-p4-fix-store-" } } },
  });
  await prisma.storeOrder.deleteMany({ where: { idempotencyKey: { startsWith: "qa-p4-fix-store-" } } });
}

async function main() {
  assertLocalDatabase();
  const devPassword = process.env.SEED_DEV_PASSWORD ?? "LocalDevOnly!2026";
  const devPasswordHash = await hashPassword(devPassword);

  const academy = await prisma.academy.findUniqueOrThrow({
    where: { slug: "veyomint" },
    select: { id: true, name: true },
  });

  const studentA = await prisma.user.findUniqueOrThrow({
    where: { email: "student@veyomint.local" },
    select: { id: true, email: true },
  });
  const studentB = await prisma.user.findUniqueOrThrow({
    where: { email: "both@veyomint.local" },
    select: { id: true, email: true },
  });
  const buyer = await prisma.user.findUniqueOrThrow({
    where: { email: "buyer@veyomint.local" },
    select: { id: true, email: true, name: true },
  });

  const course = await prisma.course.findFirst({
    where: { slug: "2d-character-animation-fundamentals", academyId: academy.id },
    select: { id: true, title: true, priceMinor: true },
  });
  if (!course) throw new Error("Enrolled course slug missing — run npm run db:seed first.");

  const passwordUser = await upsertPasswordRotateUser(academy.id, devPasswordHash);

  await cleanupPriorFixtures();

  const now = new Date();
  const expires = new Date(now.getTime() + 86400000);

  const academyOrder = await prisma.order.create({
    data: {
      idempotencyKey: "qa-p4-fix-academy-order-student-a",
      academyId: academy.id,
      userId: studentA.id,
      courseId: course.id,
      courseTitleSnapshot: course.title,
      provider: "qa_fixture",
      providerOrderId: "qa_p4_provider_order_student_a",
      providerPaymentId: "qa_p4_payment_student_a",
      unitPriceMinor: course.priceMinor,
      discountMinor: 0,
      taxMinor: 0,
      totalAmountMinor: course.priceMinor,
      currency: "INR",
      status: OrderStatus.PAID,
      paidAt: now,
      expiresAt: expires,
    },
    select: { id: true, receiptNumber: true, totalAmountMinor: true },
  });

  const enrollment = await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: studentA.id, courseId: course.id } },
    create: {
      academyId: academy.id,
      userId: studentA.id,
      courseId: course.id,
      orderId: academyOrder.id,
      status: EnrollmentStatus.ACTIVE,
    },
    update: {
      orderId: academyOrder.id,
      status: EnrollmentStatus.ACTIVE,
      revokedAt: null,
      revokedReason: null,
    },
    select: { id: true, status: true },
  });

  const invoiceSpecs = [
    { num: `${TAG}-INV-A-001`, userId: studentA.id, status: InvoiceStatus.PAID, amount: course.priceMinor, orderId: academyOrder.id, paidAt: now },
    { num: `${TAG}-INV-A-002`, userId: studentA.id, status: InvoiceStatus.PENDING, amount: 250000, orderId: null, paidAt: null },
    { num: `${TAG}-INV-A-003`, userId: studentA.id, status: InvoiceStatus.OVERDUE, amount: 150000, orderId: null, paidAt: null },
    { num: `${TAG}-INV-A-004`, userId: studentA.id, status: InvoiceStatus.PENDING, amount: 100000, orderId: null, paidAt: null },
    { num: `${TAG}-INV-A-005`, userId: studentA.id, status: InvoiceStatus.PAID, amount: 50000, orderId: null, paidAt: now },
    { num: `${TAG}-INV-A-006`, userId: studentA.id, status: InvoiceStatus.PENDING, amount: 75000, orderId: null, paidAt: null },
    { num: `${TAG}-INV-A-007`, userId: studentA.id, status: InvoiceStatus.PENDING, amount: 125000, orderId: null, paidAt: null },
    { num: `${TAG}-INV-B-001`, userId: studentB.id, status: InvoiceStatus.PAID, amount: course.priceMinor, orderId: null, paidAt: now },
  ];

  const invoices = [];
  for (const spec of invoiceSpecs) {
    const row = await prisma.feeInvoice.create({
      data: {
        invoiceNumber: spec.num,
        academyId: academy.id,
        userId: spec.userId,
        courseId: course.id,
        title: `QA fixture — ${course.title}`,
        amountMinor: spec.amount,
        currency: "INR",
        status: spec.status,
        dueDate: spec.status === InvoiceStatus.PENDING ? new Date(now.getTime() + 7 * 86400000) : null,
        paidAt: spec.paidAt,
        orderId: spec.orderId,
        notes: "Local QA fixture only — not a tax invoice.",
      },
      select: { id: true, invoiceNumber: true, userId: true, status: true, amountMinor: true },
    });
    invoices.push(row);
  }

  const asset = await prisma.storeAsset.findFirst({
    where: { status: "PUBLISHED" },
    orderBy: { sortOrder: "asc" },
    select: { id: true, title: true, priceMinor: true, sku: true },
  });
  let storeLicense = null;
  if (asset) {
    const storeOrder = await prisma.storeOrder.create({
      data: {
        orderNumber: `${TAG}-STORE-001`,
        idempotencyKey: "qa-p4-fix-store-order-buyer",
        userId: buyer.id,
        buyerFirstName: "QA",
        buyerLastName: "Buyer",
        buyerEmail: buyer.email,
        buyerPhone: "9999900000",
        subtotalMinor: asset.priceMinor,
        discountMinor: 0,
        totalAmountMinor: asset.priceMinor,
        currency: "INR",
        status: StoreOrderStatus.PAID,
        providerOrderId: "qa_p4_store_order_buyer",
        providerPaymentId: "qa_p4_store_payment_buyer",
        paidAt: now,
        items: {
          create: {
            assetId: asset.id,
            titleSnapshot: asset.title,
            skuSnapshot: asset.sku,
            unitPriceMinor: asset.priceMinor,
          },
        },
      },
      select: { id: true, orderNumber: true },
    });
    storeLicense = await prisma.assetLicense.create({
      data: {
        licenseCode: `${TAG}-LIC-BUYER-01`,
        assetId: asset.id,
        orderId: storeOrder.id,
        buyerName: buyer.name ?? "QA Store Buyer",
        buyerEmail: buyer.email,
      },
      select: { id: true, licenseCode: true, assetId: true },
    });
  }

  const inventory = {
    preparedAt: now.toISOString(),
    databaseHost: "local",
    academyId: academy.id,
    courseId: course.id,
    users: {
      studentA: { id: studentA.id, email: studentA.email },
      studentB: { id: studentB.id, email: studentB.email },
      buyer: { id: buyer.id, email: buyer.email },
      passwordRotate: { id: passwordUser.id, email: passwordUser.email },
    },
    academyOrder: {
      id: academyOrder.id,
      receiptNumber: academyOrder.receiptNumber,
      ownerUserId: studentA.id,
      totalAmountMinor: academyOrder.totalAmountMinor,
    },
    enrollment: {
      id: enrollment.id,
      status: enrollment.status,
      userId: studentA.id,
      courseId: course.id,
    },
    invoices,
    storeLicense,
    passwordAccountNote: "Uses SEED_DEV_PASSWORD from .env — rotate only on qa-password-rotate@veyomint.local",
  };

  const outDir = join(repoRoot, "docs/audits/student-buyer-flow/qa-evidence/phase4-fixtures");
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "fixture-inventory.json");
  writeFileSync(outPath, `${JSON.stringify(inventory, null, 2)}\n`, "utf8");
  console.log(`[qa-phase4] Wrote ${outPath}`);
  console.log(`[qa-phase4] Invoices: ${invoices.length}, academy order: ${academyOrder.id}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());