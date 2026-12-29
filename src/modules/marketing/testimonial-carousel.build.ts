import type { MarketingTestimonial } from "@/modules/cms/cms.types";

const MAX_CAROUSEL = 4;

export function buildTestimonialCarousel(
  published: MarketingTestimonial[],
  seeds: readonly MarketingTestimonial[],
  max = MAX_CAROUSEL,
): MarketingTestimonial[] {
  const merged: MarketingTestimonial[] = [...published];
  for (const seed of seeds) {
    if (merged.length >= max) break;
    if (merged.some((row) => row.id === seed.id || row.clientName === seed.clientName)) continue;
    merged.push(seed);
  }
  if (merged.length === 0) return [...seeds].slice(0, max);
  return merged.slice(0, max);
}