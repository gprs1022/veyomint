/**
 * Veyomint Image Audit Script (Read-only)
 *
 * Scans public/ for image assets, computes SHA-256 hashes (duplicate detection),
 * extracts basic image dimensions (PNG/JPEG/WebP/GIF) without external dependencies,
 * classifies each image into Category A (keep local), B (migrate to ImageKit), or C (never public),
 * checks references across src/ and prisma/, and writes a JSON inventory to stdout or a file.
 *
 * Usage:
 *   npx tsx scripts/images/audit-images.ts [--out docs/performance/reports/image-audit.json]
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const SCAN_DIRS = [path.join(ROOT, "src"), path.join(ROOT, "prisma")];

const IMAGE_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".svg",
  ".avif",
  ".ico",
]);

export type MigrationCategory = "A_KEEP_LOCAL" | "B_MIGRATE_IMAGEKIT" | "C_NEVER_PUBLIC";

export interface AuditedImage {
  relativePath: string;
  publicUrl: string;
  ext: string;
  bytes: number;
  width: number | null;
  height: number | null;
  sha256: string;
  category: MigrationCategory;
  imageType: string;
  imagekitPath: string | null;
  referencedIn: string[];
  duplicateOf: string | null;
  problems: string[];
  severity: "P0" | "P1" | "P2" | "P3";
}

function walkFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function readDimensions(buf: Buffer, ext: string): { width: number | null; height: number | null } {
  try {
    if (ext === ".png" && buf.length >= 24) {
      if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
        return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
      }
    }
    if (ext === ".gif" && buf.length >= 10) {
      return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
    }
    if ((ext === ".jpg" || ext === ".jpeg") && buf.length >= 4) {
      let offset = 2;
      while (offset < buf.length) {
        if (buf[offset] !== 0xff) break;
        const marker = buf[offset + 1];
        if (
          marker === 0xc0 ||
          marker === 0xc1 ||
          marker === 0xc2
        ) {
          if (offset + 9 <= buf.length) {
            return {
              height: buf.readUInt16BE(offset + 5),
              width: buf.readUInt16BE(offset + 7),
            };
          }
          break;
        }
        if (offset + 4 > buf.length) break;
        const segLen = buf.readUInt16BE(offset + 2);
        if (segLen < 2) break;
        offset += 2 + segLen;
      }
    }
    if (ext === ".webp" && buf.length >= 30) {
      const riff = buf.toString("ascii", 0, 4);
      const webp = buf.toString("ascii", 8, 12);
      if (riff === "RIFF" && webp === "WEBP") {
        const chunk = buf.toString("ascii", 12, 16);
        if (chunk === "VP8X" && buf.length >= 30) {
          const width = 1 + buf.readUIntLE(24, 3);
          const height = 1 + buf.readUIntLE(27, 3);
          return { width, height };
        }
        if (chunk === "VP8L" && buf.length >= 25) {
          const bits = buf.readUInt32LE(21);
          const width = (bits & 0x3fff) + 1;
          const height = ((bits >> 14) & 0x3fff) + 1;
          return { width, height };
        }
        if (chunk === "VP8 " && buf.length >= 30) {
          const width = buf.readUInt16LE(26) & 0x3fff;
          const height = buf.readUInt16LE(28) & 0x3fff;
          return { width, height };
        }
      }
    }
  } catch {
    // Ignore malformed binary headers
  }
  return { width: null, height: null };
}

function classifyImage(publicUrl: string, ext: string, bytes: number): {
  category: MigrationCategory;
  imageType: string;
  imagekitPath: string | null;
} {
  const lower = publicUrl.toLowerCase();

  // Category A — Keep local
  if (
    ext === ".svg" ||
    ext === ".ico" ||
    ext === ".gif" ||
    lower === "/logo.png" ||
    lower === "/favicon.png" ||
    lower === "/og-image.png" ||
    lower === "/banner.png" ||
    lower.startsWith("/google-play-badge") ||
    lower.includes("/icons/") ||
    lower.includes("/logos/") ||
    lower.includes("/badges/") ||
    lower.startsWith("/images/placeholders/")
  ) {
    return {
      category: "A_KEEP_LOCAL",
      imageType: ext === ".svg" ? "icon" : "brand",
      imagekitPath: null,
    };
  }

  // Keep small local fallback heroes / small static images (< 40 KB)
  if (bytes < 40 * 1024 && !lower.startsWith("/team/") && !lower.startsWith("/creative/characters/")) {
    return {
      category: "A_KEEP_LOCAL",
      imageType: "small-static",
      imagekitPath: null,
    };
  }

  // Category B — Migrate to ImageKit with structured kebab-case folders
  const baseName = path
    .basename(publicUrl)
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9._-]/g, "");

  if (lower.startsWith("/marketing/technology/")) {
    return {
      category: "B_MIGRATE_IMAGEKIT",
      imageType: "hero-desktop",
      imagekitPath: `/veyomint/home/hero/${baseName}`,
    };
  }
  if (lower.startsWith("/marketing/creative/")) {
    return {
      category: "B_MIGRATE_IMAGEKIT",
      imageType: "carousel",
      imagekitPath: `/veyomint/creative/banners/${baseName}`,
    };
  }
  if (lower.startsWith("/marketing/academy/")) {
    return {
      category: "B_MIGRATE_IMAGEKIT",
      imageType: "course-thumbnail",
      imagekitPath: `/veyomint/academy/thumbnails/${baseName}`,
    };
  }
  if (lower.startsWith("/marketing/store/")) {
    return {
      category: "B_MIGRATE_IMAGEKIT",
      imageType: "carousel",
      imagekitPath: `/veyomint/store/previews/${baseName}`,
    };
  }
  if (lower.startsWith("/home/")) {
    return {
      category: "B_MIGRATE_IMAGEKIT",
      imageType: "background",
      imagekitPath: `/veyomint/home/sections/${baseName}`,
    };
  }
  if (lower.startsWith("/creative/characters/")) {
    return {
      category: "B_MIGRATE_IMAGEKIT",
      imageType: "product-thumbnail",
      imagekitPath: `/veyomint/store/characters/${baseName}`,
    };
  }
  if (lower.startsWith("/creative/projects/")) {
    return {
      category: "B_MIGRATE_IMAGEKIT",
      imageType: "portfolio",
      imagekitPath: `/veyomint/creative/portfolio/${baseName}`,
    };
  }
  if (lower.startsWith("/creative/")) {
    return {
      category: "B_MIGRATE_IMAGEKIT",
      imageType: "portfolio",
      imagekitPath: `/veyomint/creative/illustrations/${baseName}`,
    };
  }
  if (lower.startsWith("/products/")) {
    const segs = lower.split("/").filter(Boolean);
    const slug = segs[1] ?? "shared";
    return {
      category: "B_MIGRATE_IMAGEKIT",
      imageType: "product-thumbnail",
      imagekitPath: `/veyomint/store/products/${slug}-${baseName}`,
    };
  }
  if (lower.startsWith("/team/")) {
    return {
      category: "B_MIGRATE_IMAGEKIT",
      imageType: "team-profile",
      imagekitPath: `/veyomint/company/team/${baseName}`,
    };
  }
  if (lower.startsWith("/images/")) {
    return {
      category: "B_MIGRATE_IMAGEKIT",
      imageType: "background",
      imagekitPath: `/veyomint/shared/marketing/${baseName}`,
    };
  }

  return {
    category: "B_MIGRATE_IMAGEKIT",
    imageType: "generic",
    imagekitPath: `/veyomint/shared/marketing/${baseName}`,
  };
}

function loadSourceCorpus(): Array<{ file: string; content: string }> {
  const corpus: Array<{ file: string; content: string }> = [];
  for (const dir of SCAN_DIRS) {
    for (const file of walkFiles(dir)) {
      if (!/\.(ts|tsx|js|jsx|mjs|json|css|md)$/.test(file)) continue;
      corpus.push({
        file: path.relative(ROOT, file).replace(/\\/g, "/"),
        content: fs.readFileSync(file, "utf8"),
      });
    }
  }
  return corpus;
}

function main() {
  const outIdx = process.argv.indexOf("--out");
  const outPath = outIdx >= 0 ? process.argv[outIdx + 1] : null;

  const files = walkFiles(PUBLIC_DIR).filter((f) =>
    IMAGE_EXTENSIONS.has(path.extname(f).toLowerCase()),
  );
  const corpus = loadSourceCorpus();
  const seenHashes = new Map<string, string>();
  const audited: AuditedImage[] = [];

  for (const file of files) {
    const buf = fs.readFileSync(file);
    const ext = path.extname(file).toLowerCase();
    const rel = path.relative(ROOT, file).replace(/\\/g, "/");
    const publicUrl = "/" + path.relative(PUBLIC_DIR, file).replace(/\\/g, "/");
    const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
    const { width, height } = readDimensions(buf, ext);
    const { category, imageType, imagekitPath } = classifyImage(publicUrl, ext, buf.length);

    const duplicateOf = seenHashes.get(sha256) ?? null;
    if (!duplicateOf) {
      seenHashes.set(sha256, publicUrl);
    }

    const baseName = path.basename(publicUrl);
    const referencedIn: string[] = [];
    for (const doc of corpus) {
      if (doc.content.includes(publicUrl) || (publicUrl.startsWith("/") && doc.content.includes(publicUrl.slice(1)))) {
        referencedIn.push(doc.file);
      } else if (baseName.length > 12 && doc.content.includes(baseName)) {
        referencedIn.push(doc.file);
      }
    }

    const problems: string[] = [];
    if (buf.length > 1_500_000) problems.push("Oversized (>1.5 MB)");
    else if (buf.length > 500_000 && ext !== ".svg") problems.push("Large (>500 KB)");
    if (ext === ".png" && buf.length > 350_000) problems.push("Uncompressed/large PNG");
    if (width && width > 2000) problems.push(`High resolution source (${width}x${height ?? "?"})`);
    if (duplicateOf) problems.push(`Duplicate of ${duplicateOf}`);
    if (referencedIn.length === 0 && ext !== ".svg") problems.push("Possibly unreferenced in src/prisma");

    let severity: "P0" | "P1" | "P2" | "P3" = "P3";
    if (category === "B_MIGRATE_IMAGEKIT" && buf.length > 1_500_000) severity = "P0";
    else if (category === "B_MIGRATE_IMAGEKIT" && buf.length > 500_000) severity = "P1";
    else if (duplicateOf || (width && width > 2000)) severity = "P2";

    audited.push({
      relativePath: rel,
      publicUrl,
      ext,
      bytes: buf.length,
      width,
      height,
      sha256,
      category,
      imageType,
      imagekitPath,
      referencedIn: referencedIn.slice(0, 8),
      duplicateOf,
      problems,
      severity,
    });
  }

  audited.sort((a, b) => b.bytes - a.bytes);

  const summary = {
    generatedAt: new Date().toISOString(),
    totalImages: audited.length,
    totalBytes: audited.reduce((s, i) => s + i.bytes, 0),
    byCategory: {
      A_KEEP_LOCAL: audited.filter((i) => i.category === "A_KEEP_LOCAL").length,
      B_MIGRATE_IMAGEKIT: audited.filter((i) => i.category === "B_MIGRATE_IMAGEKIT").length,
      C_NEVER_PUBLIC: audited.filter((i) => i.category === "C_NEVER_PUBLIC").length,
    },
    bytesByCategory: {
      A_KEEP_LOCAL: audited.filter((i) => i.category === "A_KEEP_LOCAL").reduce((s, i) => s + i.bytes, 0),
      B_MIGRATE_IMAGEKIT: audited.filter((i) => i.category === "B_MIGRATE_IMAGEKIT").reduce((s, i) => s + i.bytes, 0),
      C_NEVER_PUBLIC: audited.filter((i) => i.category === "C_NEVER_PUBLIC").reduce((s, i) => s + i.bytes, 0),
    },
    duplicateCount: audited.filter((i) => i.duplicateOf !== null).length,
    oversizedCount: audited.filter((i) => i.bytes > 500_000 && i.ext !== ".svg").length,
    criticalCount: audited.filter((i) => i.severity === "P0").length,
    highCount: audited.filter((i) => i.severity === "P1").length,
    unreferencedNonSvgCount: audited.filter((i) => i.referencedIn.length === 0 && i.ext !== ".svg").length,
  };

  const payload = { summary, items: audited };

  if (outPath) {
    const abs = path.resolve(ROOT, outPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, JSON.stringify(payload, null, 2), "utf8");
    console.log(`Audit report written to ${outPath}`);
  }

  console.log(JSON.stringify(summary, null, 2));
}

main();
