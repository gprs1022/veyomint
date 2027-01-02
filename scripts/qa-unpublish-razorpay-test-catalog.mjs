/**
 * Inventory (default) or unpublish Razorpay live-test catalog slugs on LOCAL DB only.
 * Does not delete orders, licenses, enrollments, or invoices.
 *
 *   node scripts/qa-unpublish-razorpay-test-catalog.mjs           # dry-run inventory
 *   node scripts/qa-unpublish-razorpay-test-catalog.mjs --apply      # set status → DRAFT
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const SLUG = "razorpay-live-test-1-inr";
const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const apply = process.argv.includes("--apply");

function assertLocalDatabase() {
  const url = process.env.DATABASE_URL ?? "";
  const lower = url.toLowerCase();
  const local =
    lower.includes("localhost") || lower.includes("127.0.0.1") || lower.includes("host.docker.internal");
  if (!local || /neon\.tech|supabase|vercel|amazonaws\.com|rds\./i.test(url)) {
    throw new Error("Refused: DATABASE_URL must be local. Use admin CMS on production after PO approval.");
  }
}

async function main() {
  assertLocalDatabase();

  const course = await prisma.course.findFirst({
    where: { slug: SLUG },
    select: {
      id: true,
      slug: true,
      title: true,
      status: true,
      academyId: true,
      _count: { select: { enrollments: true, orders: true } },
    },
  });

  const asset = await prisma.storeAsset.findFirst({
    where: { slug: SLUG },
    select: {
      id: true,
      slug: true,
      title: true,
      sku: true,
      status: true,
      _count: { select: { licenses: true, orderItems: true } },
    },
  });

  const report = {
    generatedAt: new Date().toISOString(),
    slug: SLUG,
    mode: apply ? "apply-local-draft" : "dry-run",
    course: course
      ? {
          id: course.id,
          title: course.title,
          status: course.status,
          enrollmentCount: course._count.enrollments,
          orderCount: course._count.orders,
        }
      : null,
    storeAsset: asset
      ? {
          id: asset.id,
          title: asset.title,
          sku: asset.sku,
          status: asset.status,
          licenseCount: asset._count.licenses,
          orderItemCount: asset._count.orderItems,
        }
      : null,
    applied: { course: false, storeAsset: false },
  };

  if (apply) {
    if (course && course.status === "PUBLISHED") {
      await prisma.course.update({ where: { id: course.id }, data: { status: "DRAFT" } });
      report.applied.course = true;
    }
    if (asset && asset.status === "PUBLISHED") {
      await prisma.storeAsset.update({ where: { id: asset.id }, data: { status: "DRAFT" } });
      report.applied.storeAsset = true;
    }

    const base = (process.env.QA_BASE_URL ?? process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "");
    const cronSecret = process.env.CRON_SECRET ?? "";
    if (base && cronSecret) {
      const revalidateRes = await fetch(`${base}/api/internal/revalidate-public-catalog`, {
        method: "POST",
        headers: {
          authorization: `Bearer ${cronSecret}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          academyCourseSlug: SLUG,
          storeAssetSlug: SLUG,
        }),
      });
      report.catalogRevalidate = {
        attempted: true,
        status: revalidateRes.status,
        ok: revalidateRes.ok,
      };
    } else {
      report.catalogRevalidate = {
        attempted: false,
        reason: "Set QA_BASE_URL (or NEXT_PUBLIC_APP_URL) and CRON_SECRET, then re-run or use Admin CMS publish/DRAFT.",
      };
    }
  }

  const outDir = join(repoRoot, "docs/audits/student-buyer-flow/qa-evidence/staging-prep");
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "razorpay-test-catalog-unpublish.json");
  writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  console.log(`[qa-unpublish] Wrote ${outPath}`);
  if (!apply) {
    console.log("[qa-unpublish] Dry run only — pass --apply on local DB after PO approval for production-like cleanup.");
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());