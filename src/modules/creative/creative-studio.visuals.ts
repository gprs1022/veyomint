/** Auto-crossfade hero backgrounds on `/services/creative` (order = slide sequence). */
export const CREATIVE_STUDIO_HERO_SLIDES = [
  "/marketing/creative/hero-3d-fantasy-world.jpg",
  "/marketing/creative/hero-3d-riverside.jpg",
  "/marketing/creative/hero-3d-character-design.jpg",
  "/marketing/creative/hero-3d-animation-rig.jpg",
] as const;

/** Marketing art for `/services/creative` — paths under `public/marketing/creative/`. */
export const CREATIVE_STUDIO_VISUALS = {
  /** First hero slide — enquiry column art + fallbacks */
  heroFolklore: CREATIVE_STUDIO_HERO_SLIDES[0],
  heroCampfire: "/marketing/creative/jungle-guru-and-boy-campfire.jpg",
  featuredSprite: "/marketing/creative/three-indian-animated-worlds.png",
  featuredHorror: "/marketing/creative/crowned-king-faces-horned-beast.jpg",
  featuredMyth: "/marketing/creative/banyan-king-and-emerald-fate.jpg",
  featuredFolklore: "/marketing/creative/lanternlit-storyteller-banyan-tree.jpg",
  characterSheet: "/marketing/creative/indian-village-character-development-sheet.jpg",
  processGif: "/marketing/creative/lantern-storyteller-emerald-grove.gif",
  processPoster: "/marketing/creative/lanternlit-storyteller-banyan-tree.jpg",
} as const;

/** Hero JPG — inspect once for next/image static sizing shortcut. */
export const CREATIVE_HERO_IMAGE_DIMENSIONS = { width: 1024, height: 409 } as const;