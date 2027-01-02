/** Removes only QA-P4-* fixture rows (non-destructive to rest of DB). */
import { PrismaClient } from "@prisma/client";

const TAG = "QA-P4";
const prisma = new PrismaClient();

await prisma.feeInvoice.deleteMany({ where: { invoiceNumber: { startsWith: `${TAG}-INV-` } } });
await prisma.order.deleteMany({ where: { idempotencyKey: { startsWith: "qa-p4-fix-" } } });
await prisma.assetLicense.deleteMany({ where: { licenseCode: { startsWith: `${TAG}-LIC-` } } });
await prisma.storeOrderItem.deleteMany({
  where: { order: { idempotencyKey: { startsWith: "qa-p4-fix-store-" } } },
});
await prisma.storeOrder.deleteMany({ where: { idempotencyKey: { startsWith: "qa-p4-fix-store-" } } });

console.log("[qa-phase4] Cleaned QA-P4 fixture rows (user qa-password-rotate@veyomint.local kept).");
await prisma.$disconnect();