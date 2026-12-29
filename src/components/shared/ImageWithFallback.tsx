"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { ImageCategory, OptimizedImageProps } from "@/types/image";
import { getCategoryFallbackSrc } from "@/lib/imagekit/image-presets";
import { shouldBypassNextOptimizer } from "@/lib/imagekit/image-url";

const GENERIC_PLACEHOLDER = "/images/placeholders/generic.svg";

export interface ImageWithFallbackProps extends OptimizedImageProps {
  /** Resolved primary URL (e.g. ImageKit URL when enabled). */
  resolvedSrc: string;
  /** Optional local path fallback if `resolvedSrc` fails (same asset on origin). */
  localFallbackSrc?: string | null;
}

/**
 * Minimal client boundary for graceful image error fallback.
 *
 * Fallback order (strictly bounded — zero infinite error loops):
 * 1. Primary (`resolvedSrc` — ImageKit optimized or original)
 * 2. Local origin fallback (`fallbackSrc` prop or `localFallbackSrc`)
 * 3. Category SVG placeholder (`/images/placeholders/<category>.svg`)
 * 4. Generic SVG placeholder (`/images/placeholders/generic.svg`)
 */
export function ImageWithFallback({
  resolvedSrc,
  localFallbackSrc,
  fallbackSrc,
  imageType = "generic" as ImageCategory,
  alt,
  objectFit,
  style,
  unoptimized,
  onError,
  ...rest
}: ImageWithFallbackProps) {
  const candidates: string[] = [];
  if (resolvedSrc) candidates.push(resolvedSrc);
  const explicitFallback = fallbackSrc || localFallbackSrc;
  if (explicitFallback && !candidates.includes(explicitFallback)) {
    candidates.push(explicitFallback);
  }
  const categoryPlaceholder = getCategoryFallbackSrc(imageType);
  if (!candidates.includes(categoryPlaceholder)) {
    candidates.push(categoryPlaceholder);
  }
  if (!candidates.includes(GENERIC_PLACEHOLDER)) {
    candidates.push(GENERIC_PLACEHOLDER);
  }

  const [stage, setStage] = useState(0);

  useEffect(() => {
    setStage(0);
  }, [resolvedSrc]);

  const currentSrc = candidates[Math.min(stage, candidates.length - 1)] ?? GENERIC_PLACEHOLDER;
  const bypassOptimizer = unoptimized ?? shouldBypassNextOptimizer(currentSrc);

  return (
    <Image
      {...rest}
      src={currentSrc}
      alt={alt}
      unoptimized={bypassOptimizer}
      style={objectFit ? { ...style, objectFit } : style}
      onError={(event) => {
        if (stage < candidates.length - 1) {
          setStage((prev) => Math.min(prev + 1, candidates.length - 1));
        }
        onError?.(event);
      }}
    />
  );
}
