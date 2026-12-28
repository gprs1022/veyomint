import { CREATIVE_STUDIO_VISUALS } from "@/modules/creative/creative-studio.visuals";

export type FeaturedProductionCard = {
  slug: string;
  genreLabel: string;
  fallbackTitle: string;
  fallbackLine: string;
  imageSrc: string;
  /** CSS object-position when using per-card image */
  imagePosition?: string;
  /** Triptych sprite position (0%, 50%, 100%) */
  spritePosition?: string;
  promotionalArt: boolean;
};

export const CREATIVE_FEATURED_PRODUCTIONS: FeaturedProductionCard[] = [
  {
    slug: "scary-crow-chalawa",
    genreLabel: "Horror & suspense",
    fallbackTitle: "Kaala Chakra",
    fallbackLine: "Supernatural drama with dramatic lighting and an atmospheric setting.",
    imageSrc: CREATIVE_STUDIO_VISUALS.featuredHorror,
    imagePosition: "58% 42%",
    spritePosition: "0% center",
    promotionalArt: true,
  },
  {
    slug: "raja-ka-bhram",
    genreLabel: "Mythological drama",
    fallbackTitle: "Raja Ka Bhram",
    fallbackLine: "Royal character design and long-form mythological storytelling.",
    imageSrc: CREATIVE_STUDIO_VISUALS.featuredMyth,
    imagePosition: "52% 40%",
    spritePosition: "50% center",
    promotionalArt: true,
  },
  {
    slug: "rahasyamayi-lakadhara",
    genreLabel: "Indian folklore",
    fallbackTitle: "Rahasyamayi Lakadhara",
    fallbackLine: "Village folklore with expressive rigs and hand-painted backgrounds.",
    imageSrc: CREATIVE_STUDIO_VISUALS.featuredFolklore,
    imagePosition: "center 35%",
    spritePosition: "100% center",
    promotionalArt: true,
  },
];

/** Per-card JPGs from `assets/creative/`; set true only if triptych sprite alignment regresses. */
export const CREATIVE_FEATURED_USE_SPRITE = false;