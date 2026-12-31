import type { ImageCategory, ImageTransformOptions } from "@/types/image";
import { getImageKitPublicConfig } from "./config";
import { getImagePreset, snapWidthToPreset } from "./image-presets";
import {
  isAllowedImageKitUrl,
  isLocalOnlyAssetPath,
  mapPublicPathToImageKitFolder,
  normalizeImageSource,
} from "./image-validation";

/**
 * Formats an ImageKit `tr` transformation string with deterministic ordering
 * so the same visual request always produces the exact same CDN cache key.
 *
 * Zero cache-busting timestamps or random query params.
 */
export function buildTransformString(
  category: ImageCategory = "generic",
  options: ImageTransformOptions = {},
): string {
  const preset = getImagePreset(category);
  const parts: string[] = [];

  const format = options.format ?? preset.format;
  if (format) {
    parts.push(`f-${format}`);
  }

  const quality = options.quality ?? preset.quality;
  if (Number.isFinite(quality)) {
    parts.push(`q-${Math.max(10, Math.min(100, Math.round(quality)))}`);
  }

  if (options.width && Number.isFinite(options.width)) {
    const snappedWidth = snapWidthToPreset(options.width, category);
    parts.push(`w-${snappedWidth}`);
  }

  if (options.height && Number.isFinite(options.height)) {
    parts.push(`h-${Math.max(1, Math.min(Math.round(options.height), 4096))}`);
  }

  const crop = options.crop ?? preset.crop;
  if (crop && (options.width || options.height)) {
    parts.push(`c-${crop}`);
  }

  if (options.focus) {
    parts.push(`fo-${options.focus}`);
  }

  if (options.blur && options.blur > 0) {
    parts.push(`bl-${Math.min(100, Math.round(options.blur))}`);
  }

  return parts.join(",");
}

/**
 * Appends/replaces the deterministic `tr=` query parameter on an ImageKit URL.
 */
function applyImageKitTransform(baseUrl: string, tr: string): string {
  if (!tr) return baseUrl;
  try {
    const parsed = new URL(baseUrl);
    parsed.searchParams.set("tr", tr);
    return parsed.toString();
  } catch {
    return baseUrl;
  }
}

/**
 * Deduplicated local paths that were skipped during migration because identical
 * bytes were already uploaded under another canonical ImageKit path.
 */
const DUPLICATE_ASSET_ALIASES: Readonly<Record<string, string>> = {
  "/products/road-rush/screenshot-1.png": "veyomint/store/products/road-rush-feature-graphic.png",
  "/products/road-rush/screenshot-2.png": "veyomint/store/products/road-rush-icon.png",
  "/marketing/home/division-creative-studio.jpg": "veyomint/academy/thumbnails/tools-desk.jpg",
};

/**
 * Central URL generator for Veyomint images.
 *
 * Rules:
 * 1. If `src` is already a valid ImageKit URL, apply deterministic transforms.
 * 2. If `src` is a Category A local-only path (SVG/logo/favicon/placeholder), return as-is.
 * 3. If ImageKit delivery is enabled and `localOnly` is false, rewrite Category B local paths
 *    to the configured ImageKit endpoint using the canonical folder mapping (or duplicate alias).
 * 4. Otherwise (disabled, unconfigured, `/api/media/*`, or external URL), return `src` safely.
 */
export function buildOptimizedImageUrl(
  src: string,
  options: ImageTransformOptions & {
    imageType?: ImageCategory;
    localOnly?: boolean;
  } = {},
): string {
  const source = normalizeImageSource(src);
  if (source.kind === "invalid") return "";

  const category = options.imageType ?? "generic";
  const tr = buildTransformString(category, options);

  // Already an ImageKit URL — apply transforms directly.
  if (source.kind === "imagekit" && isAllowedImageKitUrl(source.originalSrc)) {
    return applyImageKitTransform(source.originalSrc, tr);
  }

  // Never rewrite API media, external URLs, or explicitly local-only assets.
  if (source.kind !== "local" || options.localOnly || isLocalOnlyAssetPath(source.normalizedPath)) {
    return source.originalSrc;
  }

  const config = getImageKitPublicConfig();
  if (!config.enabled || !config.urlEndpoint) {
    return source.originalSrc;
  }

  const aliasPath = DUPLICATE_ASSET_ALIASES[source.normalizedPath.toLowerCase()];
  const ikPath = aliasPath ?? mapPublicPathToImageKitFolder(source.normalizedPath);
  const fullUrl = `${config.urlEndpoint}/${ikPath.replace(/^\/+/, "")}`;
  return applyImageKitTransform(fullUrl, tr);
}

/**
 * Builds a responsive `srcSet` string using standardized preset width buckets.
 */
export function buildImageSrcSet(
  src: string,
  category: ImageCategory = "generic",
  quality?: number,
): string | undefined {
  const preset = getImagePreset(category);
  const source = normalizeImageSource(src);
  const config = getImageKitPublicConfig();

  if (source.kind === "invalid") return undefined;
  if (source.kind === "local" && (!config.enabled || isLocalOnlyAssetPath(source.normalizedPath))) {
    return undefined;
  }
  if (source.kind === "api-media" || source.kind === "external") {
    return undefined;
  }

  return preset.widths
    .map((width) => {
      const url = buildOptimizedImageUrl(src, { imageType: category, width, quality });
      return `${url} ${width}w`;
    })
    .join(", ");
}

/**
 * Helper to determine if a URL should bypass Next.js server-side optimization
 * (prevents double optimization on ImageKit CDN URLs and avoids crashing on `/api/media/*`).
 */
export function shouldBypassNextOptimizer(src: string): boolean {
  const source = normalizeImageSource(src);
  if (source.kind === "imagekit" || source.kind === "api-media" || source.kind === "external") {
    return true;
  }
  if (source.kind === "local" && isLocalOnlyAssetPath(source.normalizedPath)) {
    return source.normalizedPath.toLowerCase().endsWith(".svg") || source.normalizedPath.toLowerCase().endsWith(".gif");
  }
  return false;
}
