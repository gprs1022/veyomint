/**
 * Verifies uploaded ImageKit URLs recorded in imagekit-manifest.json using lightweight HEAD requests.
 * Usage: npx tsx scripts/images/verify-imagekit-images.ts
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const MANIFEST_PATH = path.join(ROOT, "docs/performance/reports/imagekit-manifest.json");

interface ManifestEntry {
  originalPath: string;
  imagekitUrl: string;
  status: string;
  verified: boolean;
}

async function main() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    console.log("No manifest found yet. Run migrate-to-imagekit.ts first.");
    return;
  }

  const entries = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8")) as ManifestEntry[];
  const uploaded = entries.filter((e) => e.status === "uploaded" && e.imagekitUrl);

  if (uploaded.length === 0) {
    console.log(`Manifest has ${entries.length} planned/skipped entries and 0 uploaded URLs to verify.`);
    return;
  }

  let ok = 0;
  let failed = 0;
  for (const entry of uploaded) {
    // Verify with the canonical delivery transform so high-res originals (>25 MP) are tested
    // exactly as our app serves them (never bare original URLs).
    const testUrl = entry.imagekitUrl.includes("?")
      ? entry.imagekitUrl
      : `${entry.imagekitUrl}?tr=f-auto,q-82,w-1200,c-at_max`;
    try {
      const res = await fetch(testUrl, {
        method: "HEAD",
        signal: AbortSignal.timeout(10_000),
      });
      if (res.ok) {
        entry.verified = true;
        ok++;
      } else {
        entry.verified = false;
        failed++;
        console.error(`FAIL (${res.status}): ${entry.imagekitUrl}`);
      }
    } catch (err) {
      entry.verified = false;
      failed++;
      console.error(`ERROR: ${entry.imagekitUrl} — ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(entries, null, 2), "utf8");
  console.log(`Verification complete: ok=${ok}, failed=${failed}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
