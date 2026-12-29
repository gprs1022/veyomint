import type { ImageCategory, ImageTransformPreset } from "@/types/image";

/**
 * Standardized transformation presets tuned for ImageKit Forever Free Plan
 * (20 GB/mo bandwidth, 3 GB storage).
 *
 * Snapping widths to small fixed buckets maximizes ImageKit CDN cache hits
 * and prevents generating dozens of near-identical variants per asset.
 */
export const IMAGE_PRESETS: Record<ImageCategory, ImageTransformPreset> = {
  "hero-desktop": {
    id: "hero-desktop",
    maxWidth: 1920,
    widths: [640, 1080, 1440, 1920],
    quality: 82,
    crop: "at_max",
    format: "auto",
    targetMaxKb: 350,
    fallbackSrc: "/images/placeholders/hero.svg",
  },
  "hero-mobile": {
    id: "hero-mobile",
    maxWidth: 768,
    widths: [390, 480, 640, 768],
    quality: 78,
    crop: "at_max",
    format: "auto",
    targetMaxKb: 150,
    fallbackSrc: "/images/placeholders/hero.svg",
  },
  carousel: {
    id: "carousel",
    maxWidth: 1600,
    widths: [640, 960, 1200, 1600],
    quality: 80,
    crop: "at_max",
    format: "auto",
    targetMaxKb: 250,
    fallbackSrc: "/images/placeholders/hero.svg",
  },
  "course-thumbnail": {
    id: "course-thumbnail",
    maxWidth: 800,
    widths: [400, 640, 800],
    quality: 78,
    crop: "at_max",
    format: "auto",
    targetMaxKb: 120,
    fallbackSrc: "/images/placeholders/course.svg",
  },
  "product-thumbnail": {
    id: "product-thumbnail",
    maxWidth: 600,
    widths: [320, 480, 600],
    quality: 78,
    crop: "at_max",
    format: "auto",
    targetMaxKb: 100,
    fallbackSrc: "/images/placeholders/product.svg",
  },
  portfolio: {
    id: "portfolio",
    maxWidth: 1200,
    widths: [480, 800, 1200],
    quality: 82,
    crop: "at_max",
    format: "auto",
    targetMaxKb: 200,
    fallbackSrc: "/images/placeholders/portfolio.svg",
  },
  "team-profile": {
    id: "team-profile",
    maxWidth: 500,
    widths: [160, 320, 500],
    quality: 78,
    crop: "maintain_ratio",
    format: "auto",
    targetMaxKb: 70,
    fallbackSrc: "/images/placeholders/profile.svg",
  },
  testimonial: {
    id: "testimonial",
    maxWidth: 200,
    widths: [96, 160, 200],
    quality: 75,
    crop: "maintain_ratio",
    format: "auto",
    targetMaxKb: 30,
    fallbackSrc: "/images/placeholders/testimonial.svg",
  },
  "blog-thumbnail": {
    id: "blog-thumbnail",
    maxWidth: 1200,
    widths: [480, 800, 1200],
    quality: 80,
    crop: "at_max",
    format: "auto",
    targetMaxKb: 150,
    fallbackSrc: "/images/placeholders/generic.svg",
  },
  background: {
    id: "background",
    maxWidth: 1920,
    widths: [768, 1280, 1920],
    quality: 78,
    crop: "at_max",
    format: "auto",
    targetMaxKb: 300,
    fallbackSrc: "/images/placeholders/hero.svg",
  },
  icon: {
    id: "icon",
    maxWidth: 128,
    widths: [64, 128],
    quality: 85,
    crop: "at_max",
    format: "auto",
    targetMaxKb: 20,
    fallbackSrc: "/images/placeholders/generic.svg",
  },
  generic: {
    id: "generic",
    maxWidth: 1200,
    widths: [400, 800, 1200],
    quality: 80,
    crop: "at_max",
    format: "auto",
    targetMaxKb: 200,
    fallbackSrc: "/images/placeholders/generic.svg",
  },
};

export function getImagePreset(category: ImageCategory = "generic"): ImageTransformPreset {
  return IMAGE_PRESETS[category] ?? IMAGE_PRESETS.generic;
}

/**
 * Snaps an arbitrary requested width to the nearest standardized bucket
 * inside a preset to prevent cache fragmentation on ImageKit's CDN.
 */
export function snapWidthToPreset(requestedWidth: number, category: ImageCategory = "generic"): number {
  const preset = getImagePreset(category);
  const clamped = Math.max(32, Math.min(Math.round(requestedWidth), preset.maxWidth));
  for (const bucket of preset.widths) {
    if (clamped <= bucket) return bucket;
  }
  return preset.maxWidth;
}

/**
 * Returns the category-specific local SVG placeholder path.
 */
export function getCategoryFallbackSrc(category: ImageCategory = "generic"): string {
  return getImagePreset(category).fallbackSrc;
}
