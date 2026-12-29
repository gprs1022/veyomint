import type { OptimizedImageProps } from "@/types/image";
import { getImagePreset } from "@/lib/imagekit/image-presets";
import { buildOptimizedImageUrl } from "@/lib/imagekit/image-url";
import { isLocalOnlyAssetPath, normalizeImageSource } from "@/lib/imagekit/image-validation";
import { ImageWithFallback } from "./ImageWithFallback";

/**
 * Centralized Veyomint image component.
 *
 * Works cleanly inside Server Components and Client Components:
 * - Resolves ImageKit CDN URLs using standardized presets when enabled.
 * - Falls back automatically to local origin images when ImageKit is disabled or fails.
 * - Never double-optimizes ImageKit CDN URLs through Vercel's image optimizer.
 * - Preserves full Next.js Image props (`fill`, `sizes`, `priority`, `fetchPriority`, etc.).
 */
export function OptimizedImage({
  src,
  alt,
  imageType = "generic",
  fallbackSrc,
  quality,
  width,
  height,
  fill,
  loading,
  priority,
  fetchPriority,
  localOnly = false,
  ...rest
}: OptimizedImageProps) {
  const preset = getImagePreset(imageType);
  const normalized = normalizeImageSource(src);

  const numericWidth = typeof width === "number" ? width : undefined;
  const resolvedQuality = typeof quality === "number" ? quality : preset.quality;

  const isLocalOnly = localOnly || (normalized.kind === "local" && isLocalOnlyAssetPath(normalized.normalizedPath));
  const resolvedSrc =
    normalized.kind === "invalid"
      ? preset.fallbackSrc
      : buildOptimizedImageUrl(src, {
          imageType,
          width: fill ? preset.maxWidth : numericWidth,
          quality: resolvedQuality,
          localOnly: isLocalOnly,
        });

  const localFallback =
    fallbackSrc ??
    (normalized.kind === "local" ? normalized.originalSrc : normalized.localFallbackSrc);

  return (
    <ImageWithFallback
      {...rest}
      resolvedSrc={resolvedSrc}
      localFallbackSrc={localFallback}
      fallbackSrc={fallbackSrc}
      src={resolvedSrc}
      alt={alt}
      imageType={imageType}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      fill={fill}
      quality={resolvedQuality}
      priority={priority}
      loading={priority ? undefined : loading ?? "lazy"}
      fetchPriority={priority ? fetchPriority ?? "high" : fetchPriority}
    />
  );
}
