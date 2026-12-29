import type { ImageCategory, NormalizedImageSource } from "@/types/image";
import { getImageKitPublicConfig } from "./config";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

/** Maximum file size for admin ImageKit uploads (4 MB — well within Free Plan limits). */
export const MAX_IMAGEKIT_UPLOAD_BYTES = 4 * 1024 * 1024;

/** Maximum allowed pixel dimension on either axis for uploaded images. */
export const MAX_IMAGE_DIMENSION_PX = 4096;

/**
 * Category A local-only prefixes/paths that must NEVER be rewritten to ImageKit.
 */
const LOCAL_ONLY_PREFIXES = [
  "/icons/",
  "/logos/",
  "/badges/",
  "/images/placeholders/",
  "/google-play-badge",
] as const;

const LOCAL_ONLY_EXACT_PATHS = new Set([
  "/logo.png",
  "/favicon.png",
  "/og-image.png",
  "/banner.png",
]);

/**
 * Allowed external image hostnames in addition to the configured ImageKit endpoint.
 */
const STATIC_ALLOWED_HOSTS = new Set(["ik.imagekit.io"]);

/**
 * Detects real image MIME type by inspecting magic bytes (never trusting Content-Type alone).
 */
export function detectImageMimeFromBytes(buf: Uint8Array): AllowedImageMimeType | null {
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "image/png";
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    buf.length >= 12 &&
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

/**
 * Extracts PNG/JPEG/WebP dimensions from raw bytes without heavy native dependencies.
 */
export function readImageDimensions(
  buf: Uint8Array,
  mimeType: AllowedImageMimeType,
): { width: number; height: number } | null {
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  try {
    if (mimeType === "image/png" && buf.byteLength >= 24) {
      return {
        width: view.getUint32(16, false),
        height: view.getUint32(20, false),
      };
    }
    if (mimeType === "image/jpeg" && buf.byteLength >= 4) {
      let offset = 2;
      while (offset + 9 <= buf.byteLength) {
        if (buf[offset] !== 0xff) break;
        const marker = buf[offset + 1];
        if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
          return {
            height: view.getUint16(offset + 5, false),
            width: view.getUint16(offset + 7, false),
          };
        }
        const segLen = view.getUint16(offset + 2, false);
        if (segLen < 2) break;
        offset += 2 + segLen;
      }
    }
    if (mimeType === "image/webp" && buf.byteLength >= 30) {
      const chunk = String.fromCharCode(
        buf[12] ?? 0,
        buf[13] ?? 0,
        buf[14] ?? 0,
        buf[15] ?? 0,
      );
      if (chunk === "VP8X") {
        const w = 1 + ((buf[24] ?? 0) | ((buf[25] ?? 0) << 8) | ((buf[26] ?? 0) << 16));
        const h = 1 + ((buf[27] ?? 0) | ((buf[28] ?? 0) << 8) | ((buf[29] ?? 0) << 16));
        return { width: w, height: h };
      }
      if (chunk === "VP8L") {
        const bits = view.getUint32(21, true);
        return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
      }
      if (chunk === "VP8 ") {
        return {
          width: view.getUint16(26, true) & 0x3fff,
          height: view.getUint16(28, true) & 0x3fff,
        };
      }
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Checks whether a path belongs to Category A (local-only brand/SVG/placeholder asset).
 */
export function isLocalOnlyAssetPath(pathname: string): boolean {
  const lower = pathname.split("?")[0]?.toLowerCase() ?? "";
  if (lower.endsWith(".svg") || lower.endsWith(".ico") || lower.endsWith(".gif")) {
    return true;
  }
  if (LOCAL_ONLY_EXACT_PATHS.has(lower)) return true;
  return LOCAL_ONLY_PREFIXES.some((prefix) => lower.startsWith(prefix));
}

/**
 * Checks whether an external URL belongs to the configured ImageKit endpoint or static allowlist.
 */
export function isAllowedImageKitUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    const host = parsed.hostname.toLowerCase();
    const { hostname: configuredHost } = getImageKitPublicConfig();
    if (configuredHost && host === configuredHost) return true;
    return STATIC_ALLOWED_HOSTS.has(host);
  } catch {
    return false;
  }
}

/**
 * Converts a local public path or filename to a safe lowercase kebab-case ImageKit filename.
 */
export function sanitizeImageFilename(filename: string, fallbackExt = "webp"): string {
  const base = (filename || "asset")
    .trim()
    .toLowerCase()
    .replace(/^.*[\\/]/, "");
  const dotIdx = base.lastIndexOf(".");
  const rawName = dotIdx > 0 ? base.slice(0, dotIdx) : base;
  const rawExt = dotIdx > 0 ? base.slice(dotIdx + 1).replace(/[^a-z0-9]/g, "") : fallbackExt;
  const safeName =
    rawName
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || "asset";
  const safeExt = ["png", "jpg", "jpeg", "webp"].includes(rawExt) ? rawExt : fallbackExt;
  return `${safeName}.${safeExt}`;
}

/**
 * Normalizes any image `src` into a typed source descriptor so URL builders and
 * fallback handlers make consistent, safe decisions.
 */
export function normalizeImageSource(rawSrc: string | null | undefined): NormalizedImageSource {
  if (!rawSrc || typeof rawSrc !== "string") {
    return { kind: "invalid", originalSrc: "", normalizedPath: "", localFallbackSrc: null };
  }
  const trimmed = rawSrc.trim();
  if (!trimmed || trimmed.startsWith("javascript:") || trimmed.startsWith("data:image/svg")) {
    return { kind: "invalid", originalSrc: trimmed, normalizedPath: "", localFallbackSrc: null };
  }

  if (trimmed.startsWith("/api/media/")) {
    return {
      kind: "api-media",
      originalSrc: trimmed,
      normalizedPath: trimmed,
      localFallbackSrc: trimmed,
    };
  }

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    const clean = trimmed.split("?")[0] ?? trimmed;
    return {
      kind: isLocalOnlyAssetPath(clean) ? "local" : "local",
      originalSrc: trimmed,
      normalizedPath: clean,
      localFallbackSrc: trimmed,
    };
  }

  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    if (isAllowedImageKitUrl(trimmed)) {
      try {
        const parsed = new URL(trimmed);
        return {
          kind: "imagekit",
          originalSrc: trimmed,
          normalizedPath: parsed.pathname,
          localFallbackSrc: null,
        };
      } catch {
        return { kind: "invalid", originalSrc: trimmed, normalizedPath: "", localFallbackSrc: null };
      }
    }
    return {
      kind: "external",
      originalSrc: trimmed,
      normalizedPath: trimmed,
      localFallbackSrc: null,
    };
  }

  return { kind: "invalid", originalSrc: trimmed, normalizedPath: "", localFallbackSrc: null };
}

/**
 * Maps a local public path (e.g. `/creative/projects/foo.png`) to its canonical
 * ImageKit folder path (`veyomint/creative/portfolio/foo.png`).
 */
export function mapPublicPathToImageKitFolder(publicPath: string): string {
  const clean = (publicPath.split("?")[0] ?? publicPath).toLowerCase();
  const base = sanitizeImageFilename(clean);

  if (clean.startsWith("/marketing/technology/")) return `veyomint/home/hero/${base}`;
  if (clean.startsWith("/marketing/creative/")) return `veyomint/creative/banners/${base}`;
  if (clean.startsWith("/marketing/academy/")) return `veyomint/academy/thumbnails/${base}`;
  if (clean.startsWith("/marketing/store/")) return `veyomint/store/previews/${base}`;
  if (clean.startsWith("/home/")) return `veyomint/home/sections/${base}`;
  if (clean.startsWith("/creative/characters/")) return `veyomint/store/characters/${base}`;
  if (clean.startsWith("/creative/projects/")) return `veyomint/creative/portfolio/${base}`;
  if (clean.startsWith("/creative/")) return `veyomint/creative/illustrations/${base}`;
  if (clean.startsWith("/products/")) {
    const segs = clean.split("/").filter(Boolean);
    const slug = segs[1] ?? "shared";
    return `veyomint/store/products/${slug}-${base}`;
  }
  if (clean.startsWith("/team/")) return `veyomint/company/team/${base}`;
  if (clean.startsWith("/blog/")) return `veyomint/blog/thumbnails/${base}`;
  return `veyomint/shared/marketing/${base}`;
}

export function isValidImageCategory(value: string): value is ImageCategory {
  return [
    "hero-desktop",
    "hero-mobile",
    "carousel",
    "course-thumbnail",
    "product-thumbnail",
    "portfolio",
    "team-profile",
    "testimonial",
    "blog-thumbnail",
    "background",
    "icon",
    "generic",
  ].includes(value);
}
