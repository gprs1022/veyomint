/**
 * Local-only: point the QA-P4 store license asset at a public fixture file for download E2E.
 * Does not modify payment logic. Usage: node scripts/qa-phase5-ensure-download-fixture.mjs
 */
import { PrismaClient } from "@prisma/client";

const TAG = "QA-P4-LIC-BUYER-01";
const prisma = new PrismaClient();

function assertLocalDatabase() {
  const url = process.env.DATABASE_URL ?? "";
  const lower = url.toLowerCase();
  if (!lower.includes("localhost") && !lower.includes("127.0.0.1")) {
    throw new Error("DATABASE_URL does not look local — refused.");
  }
}

async function main() {
  assertLocalDatabase();
  const base = (process.env.QA_BASE_URL ?? "http://127.0.0.1:3100").replace(/\/$/, "");
  // Root static path excluded from middleware (same pattern as logo.png).
  const downloadUrl = `${base}/logo.png`;

  const license = await prisma.assetLicense.findFirst({
    where: { licenseCode: TAG },
    select: { id: true, assetId: true },
  });
  if (!license) {
    console.warn(`[qa-phase5] No license ${TAG} — run qa-phase4-prepare-fixtures.mjs first.`);
    return;
  }

  await prisma.storeAsset.update({
    where: { id: license.assetId },
    data: { downloadUrlOrKey: downloadUrl },
  });
  await prisma.assetLicense.update({
    where: { id: license.id },
    data: { downloadCount: 0, isRevoked: false },
  });
  console.log(`[qa-phase5] Asset ${license.assetId} download URL → ${downloadUrl}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());