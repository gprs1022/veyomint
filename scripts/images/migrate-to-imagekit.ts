/**
 * Veyomint → ImageKit Migration Script (DRY-RUN BY DEFAULT)
 *
 * Reads docs/performance/reports/image-audit.json, checks storage quota against
 * ImageKit Forever Free Plan (3 GB), deduplicates by SHA-256, and writes a manifest.
 *
 * Usage:
 *   npx tsx scripts/images/migrate-to-imagekit.ts              # dry-run (default, safe)
 *   npx tsx scripts/images/migrate-to-imagekit.ts --execute    # actual upload (requires credentials + authorization)
 *
 * Never deletes local files. Never modifies database records.
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const AUDIT_PATH = path.join(ROOT, "docs/performance/reports/image-audit.json");
const MANIFEST_PATH = path.join(ROOT, "docs/performance/reports/imagekit-manifest.json");
const FREE_STORAGE_BYTES = 3 * 1024 * 1024 * 1024; // 3 GB

interface AuditItem {
  relativePath: string;
  publicUrl: string;
  ext: string;
  bytes: number;
  sha256: string;
  category: "A_KEEP_LOCAL" | "B_MIGRATE_IMAGEKIT" | "C_NEVER_PUBLIC";
  imageType: string;
  imagekitPath: string | null;
  duplicateOf: string | null;
}

interface ManifestEntry {
  originalPath: string;
  imagekitPath: string;
  imagekitFileId: string;
  imagekitUrl: string;
  originalSize: number;
  uploadedSize: number;
  fallbackPath: string;
  sha256: string;
  status: "planned" | "uploaded" | "skipped_duplicate" | "failed";
  error?: string;
  verified: boolean;
}

function loadExistingManifest(): Map<string, ManifestEntry> {
  const map = new Map<string, ManifestEntry>();
  if (!fs.existsSync(MANIFEST_PATH)) return map;
  try {
    const raw = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8")) as ManifestEntry[];
    for (const entry of raw) {
      map.set(entry.originalPath, entry);
    }
  } catch {
    // Start fresh if malformed
  }
  return map;
}

function saveManifest(entries: ManifestEntry[]) {
  fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(entries, null, 2), "utf8");
}

function detectMime(ext: string): string | null {
  if (ext === ".png") return "image/png";
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".webp") return "image/webp";
  return null;
}

async function uploadOne(
  absPath: string,
  ikPath: string,
  ext: string,
  privateKey: string,
): Promise<{ fileId: string; url: string; size: number; filePath: string }> {
  const mime = detectMime(ext);
  if (!mime) {
    throw new Error(`Unsupported upload extension: ${ext}`);
  }
  const bytes = fs.readFileSync(absPath);
  const folder = path.posix.dirname(ikPath);
  const fileName = path.posix.basename(ikPath);

  const form = new FormData();
  form.append("file", `data:${mime};base64,${bytes.toString("base64")}`);
  form.append("fileName", fileName);
  form.append("folder", folder.startsWith("/") ? folder : `/${folder}`);
  form.append("useUniqueFileName", "false");
  form.append("tags", "veyomint,migration");

  const authHeader = `Basic ${Buffer.from(`${privateKey}:`).toString("base64")}`;

  let lastError: unknown;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
        method: "POST",
        headers: { Authorization: authHeader },
        body: form,
        signal: AbortSignal.timeout(30_000),
      });
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`HTTP ${res.status}: ${text.slice(0, 180)}`);
      }
      const data = (await res.json()) as {
        fileId: string;
        url: string;
        size?: number;
        filePath: string;
      };
      return {
        fileId: data.fileId,
        url: data.url,
        size: data.size ?? bytes.byteLength,
        filePath: data.filePath,
      };
    } catch (err) {
      lastError = err;
      if (attempt < 3) {
        await new Promise((r) => setTimeout(r, attempt * 1000));
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

async function main() {
  const execute = process.argv.includes("--execute");

  if (!fs.existsSync(AUDIT_PATH)) {
    console.error("Missing audit report. Run: npx tsx scripts/images/audit-images.ts --out docs/performance/reports/image-audit.json");
    process.exit(1);
  }

  const audit = JSON.parse(fs.readFileSync(AUDIT_PATH, "utf8")) as { items: AuditItem[] };
  const candidates = audit.items.filter(
    (item) => item.category === "B_MIGRATE_IMAGEKIT" && item.imagekitPath && detectMime(item.ext),
  );

  const totalBytes = candidates.reduce((s, c) => s + c.bytes, 0);
  const uniqueCandidates = candidates.filter((c) => !c.duplicateOf);
  const uniqueBytes = uniqueCandidates.reduce((s, c) => s + c.bytes, 0);

  console.log(`Mode: ${execute ? "EXECUTE (UPLOAD)" : "DRY-RUN (NO UPLOADS)"}`);
  console.log(`Eligible Category B images: ${candidates.length} (${(totalBytes / 1024 / 1024).toFixed(2)} MB)`);
  console.log(`Unique (deduplicated):      ${uniqueCandidates.length} (${(uniqueBytes / 1024 / 1024).toFixed(2)} MB)`);
  console.log(`Free-plan storage usage:    ${((uniqueBytes / FREE_STORAGE_BYTES) * 100).toFixed(2)}% of 3 GB`);

  const existing = loadExistingManifest();
  const hashToUploaded = new Map<string, ManifestEntry>();
  for (const entry of existing.values()) {
    if (entry.status === "uploaded") {
      hashToUploaded.set(entry.sha256, entry);
    }
  }

  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY?.trim() ?? "";
  const urlEndpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT?.trim() ?? "";
  if (execute && (!privateKey || !urlEndpoint)) {
    console.error("ERROR: IMAGEKIT_PRIVATE_KEY and NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT are required for --execute.");
    process.exit(1);
  }

  const manifest: ManifestEntry[] = [];
  let uploadedCount = 0;
  let failedCount = 0;
  let skippedDupCount = 0;

  for (const item of candidates) {
    const prev = existing.get(item.publicUrl);
    if (prev && prev.status === "uploaded") {
      manifest.push(prev);
      continue;
    }

    const dup = hashToUploaded.get(item.sha256);
    if (dup) {
      skippedDupCount++;
      manifest.push({
        originalPath: item.publicUrl,
        imagekitPath: dup.imagekitPath,
        imagekitFileId: dup.imagekitFileId,
        imagekitUrl: dup.imagekitUrl,
        originalSize: item.bytes,
        uploadedSize: 0,
        fallbackPath: item.publicUrl,
        sha256: item.sha256,
        status: "skipped_duplicate",
        verified: false,
      });
      continue;
    }

    if (!execute) {
      manifest.push({
        originalPath: item.publicUrl,
        imagekitPath: item.imagekitPath!,
        imagekitFileId: "",
        imagekitUrl: "",
        originalSize: item.bytes,
        uploadedSize: 0,
        fallbackPath: item.publicUrl,
        sha256: item.sha256,
        status: "planned",
        verified: false,
      });
      continue;
    }

    try {
      const absPath = path.join(ROOT, item.relativePath);
      const res = await uploadOne(absPath, item.imagekitPath!, item.ext, privateKey);
      const entry: ManifestEntry = {
        originalPath: item.publicUrl,
        imagekitPath: res.filePath,
        imagekitFileId: res.fileId,
        imagekitUrl: res.url,
        originalSize: item.bytes,
        uploadedSize: res.size,
        fallbackPath: item.publicUrl,
        sha256: item.sha256,
        status: "uploaded",
        verified: false,
      };
      manifest.push(entry);
      hashToUploaded.set(item.sha256, entry);
      uploadedCount++;
      console.log(`Uploaded [${uploadedCount}]: ${item.publicUrl} -> ${res.filePath}`);
    } catch (err) {
      failedCount++;
      const message = err instanceof Error ? err.message : String(err);
      console.error(`Failed: ${item.publicUrl} — ${message}`);
      manifest.push({
        originalPath: item.publicUrl,
        imagekitPath: item.imagekitPath!,
        imagekitFileId: "",
        imagekitUrl: "",
        originalSize: item.bytes,
        uploadedSize: 0,
        fallbackPath: item.publicUrl,
        sha256: item.sha256,
        status: "failed",
        error: message,
        verified: false,
      });
    }
  }

  saveManifest(manifest);
  console.log(`\nManifest saved to docs/performance/reports/imagekit-manifest.json`);
  console.log(`Summary: planned=${manifest.filter((m) => m.status === "planned").length}, uploaded=${uploadedCount}, skipped_duplicate=${skippedDupCount}, failed=${failedCount}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
