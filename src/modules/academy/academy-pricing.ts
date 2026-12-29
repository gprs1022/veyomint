/** Canonical list prices for seeded catalog slugs (paise). DB `compare_at_minor` wins when selected. */
const COURSE_LIST_PRICE_MINOR: Record<string, number> = {
  "2d-character-animation-fundamentals": 399900,
  "3d-blender-creator-studio": 649900,
};

export function resolveCourseListPriceMinor(
  slug: string,
  compareAtMinorFromDb?: number | null,
): number | null {
  if (compareAtMinorFromDb != null && compareAtMinorFromDb > 0) {
    return compareAtMinorFromDb;
  }
  return COURSE_LIST_PRICE_MINOR[slug] ?? null;
}

/** Sale discount from list (compare-at) vs current price_minor. */
export function academyCourseDiscountPercent(
  priceMinor: number,
  compareAtMinor: number | null | undefined,
): number {
  if (compareAtMinor == null || compareAtMinor <= priceMinor) {
    return 0;
  }
  return Math.round(((compareAtMinor - priceMinor) / compareAtMinor) * 100);
}