/** Slugs shown on Technology Studio “Built by Veyomint” when client logos are sparse. */
export const BUILT_BY_PRODUCT_SLUGS = ["kagazgo", "zingqr"] as const;

export const PRODUCT_MARKETING_BANNERS: Record<string, string> = {
  kagazgo: "/marketing/products/kagazgo-marketing-banner.jpg",
  zingqr: "/marketing/products/zingqr-marketing-banner.jpg",
};

export type BuiltByProductRow = {
  slug: string;
  name: string;
  tagline: string;
  shortDescription: string;
  iconUrl: string;
  featureGraphic: string | null;
  playStoreUrl: string | null;
  productStatus: string;
};

export function pickBuiltByProducts(products: BuiltByProductRow[]): BuiltByProductRow[] {
  const order = new Map(BUILT_BY_PRODUCT_SLUGS.map((slug, i) => [slug, i]));
  const preferred = products
    .filter((p) => order.has(p.slug as (typeof BUILT_BY_PRODUCT_SLUGS)[number]))
    .sort((a, b) => (order.get(a.slug as (typeof BUILT_BY_PRODUCT_SLUGS)[number]) ?? 99) - (order.get(b.slug as (typeof BUILT_BY_PRODUCT_SLUGS)[number]) ?? 99));
  if (preferred.length > 0) return preferred;
  return products.slice(0, 4);
}