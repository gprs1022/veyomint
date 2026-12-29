export type StoreLandingHeroSlide = {
  id: string;
  titleLead: string;
  titleAccent: string;
  description: string;
  ctaLabel: string;
  href: string;
  imageSrc: string;
};

export const STORE_LANDING_HERO_SLIDES: readonly StoreLandingHeroSlide[] = [
  {
    id: "store-home",
    titleLead: "Animation assets for your",
    titleAccent: "next story.",
    description:
      "Choose a character, find a setting and add the sound effects that bring your scene to life. Explore 2D and 3D rigs, illustrated backgrounds and audio packs from Veyomint Creative Studio.",
    ctaLabel: "Browse all assets",
    href: "/store/shop",
    imageSrc: "/marketing/store/hero-slide-01-store.webp",
  },
  {
    id: "backgrounds",
    titleLead: "Set the scene with illustrated",
    titleAccent: "backgrounds.",
    description:
      "Start at a riverside cottage or follow a forest path after dark. Choose a backdrop for a quiet conversation by the river or a midnight chase through the trees.",
    ctaLabel: "Browse backgrounds",
    href: "/store/shop?category=PSD_BACKGROUND",
    imageSrc: "/marketing/store/hero-slide-02-backgrounds.webp",
  },
  {
    id: "character-rigs",
    titleLead: "Meet the cast of your",
    titleAccent: "next animation.",
    description:
      "A raised eyebrow, a quick turn, a dash across the village. Explore 2D and 3D character rigs for expressive faces and full-body movement.",
    ctaLabel: "Browse characters",
    href: "/store/shop?category=CHARACTER_RIG",
    imageSrc: "/marketing/store/hero-slide-03-character-rigs.webp",
  },
  {
    id: "sound-effects",
    titleLead: "Let your audience hear",
    titleAccent: "the story.",
    description:
      "An anklet jingles. Thunder rolls across the valley. A whisper breaks the silence. Explore sound effects for everyday scenes, cartoon comedy and horror.",
    ctaLabel: "Browse sound effects",
    href: "/store/shop?category=ANIMATION_ASSET",
    imageSrc: "/marketing/store/hero-slide-04-sound-effects.webp",
  },
] as const;

export const STORE_LANDING_VERIFY_LICENSE_HREF = "/store/verify-license" as const;