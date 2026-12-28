import { CREATIVE_STUDIO_VISUALS } from "@/modules/creative/creative-studio.visuals";

const BY_SLUG: Record<string, string> = {
  "toonacharya-creative-animation-showcase": CREATIVE_STUDIO_VISUALS.featuredFolklore,
  "scary-crow-chalawa": CREATIVE_STUDIO_VISUALS.featuredHorror,
  "raja-ka-bhram": CREATIVE_STUDIO_VISUALS.featuredMyth,
  "rahasyamayi-lakadhara": CREATIVE_STUDIO_VISUALS.featuredFolklore,
};

const ROTATE = [
  CREATIVE_STUDIO_VISUALS.featuredHorror,
  CREATIVE_STUDIO_VISUALS.featuredMyth,
  CREATIVE_STUDIO_VISUALS.featuredFolklore,
  CREATIVE_STUDIO_VISUALS.characterSheet,
] as const;

const LEGACY_THUMBS = ["/creative/toon-acharya-hero.jpg", "/banner.png", "/og-image.png"];

/** Homepage showreel — marketing art instead of YouTube thumbnails / placeholders. */
export function resolveHomeCreativeCover(slug: string, cmsCoverUrl: string, index: number): string {
  const mapped = BY_SLUG[slug];
  if (mapped) return mapped;
  if (LEGACY_THUMBS.some((legacy) => cmsCoverUrl.includes(legacy) || cmsCoverUrl.endsWith(legacy))) {
    return ROTATE[index % ROTATE.length] ?? CREATIVE_STUDIO_VISUALS.featuredFolklore;
  }
  return cmsCoverUrl;
}