import type { ImageLoaderProps } from "next/image";
import { getImageKitPublicConfig } from "./config";
import { buildOptimizedImageUrl } from "./image-url";
import { isAllowedImageKitUrl, isLocalOnlyAssetPath } from "./image-validation";

/**
 * Lightweight Next.js ImageLoader for ImageKit.
 *
 * Designed to avoid double optimization:
 * - For ImageKit URLs and enabled Category B paths, delegates resizing/format
 *   conversion directly to ImageKit CDN (`tr=f-auto,q-...,w-...,c-at_max`).
 * - For local-only assets, `/api/media/*`, or when ImageKit is disabled,
 *   returns the path unmodified so Next.js/browser serves it cleanly.
 */
export function imageKitLoader({ src, width, quality }: ImageLoaderProps): string {
  if (!src) return "";

  if (src.startsWith("/api/media/") || isLocalOnlyAssetPath(src)) {
    return src;
  }

  if (isAllowedImageKitUrl(src)) {
    return buildOptimizedImageUrl(src, {
      width,
      quality: quality ?? 80,
      crop: "at_max",
      format: "auto",
    });
  }

  const config = getImageKitPublicConfig();
  if (config.enabled && src.startsWith("/") && !src.startsWith("//")) {
    return buildOptimizedImageUrl(src, {
      width,
      quality: quality ?? 80,
      crop: "at_max",
      format: "auto",
    });
  }

  return src;
}

export default imageKitLoader;
