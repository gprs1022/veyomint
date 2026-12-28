export const KAGAZGO_FEATURED_COPY = {
  headline: "An Android toolkit for everyday PDF tasks",
  challenge: "Bring common document tasks into one mobile workflow.",
  built:
    "A Flutter app with tools for scanning, merging, compressing, and converting documents — using features verified in the live build.",
  proof: "In-house product · verified Play Store listing",
  outcome:
    "Shipped on-device scanning, ID card mode, PDF merge, compression, and KYC watermarks — what users can do today in the public build.",
} as const;

export function resolveKagazGoFeaturedCopy(product: { shortDescription: string; tagline: string } | null) {
  if (!product) return KAGAZGO_FEATURED_COPY;
  return {
    ...KAGAZGO_FEATURED_COPY,
    built: product.shortDescription || KAGAZGO_FEATURED_COPY.built,
  };
}