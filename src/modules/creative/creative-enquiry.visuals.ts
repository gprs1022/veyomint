import { CREATIVE_STUDIO_VISUALS } from "@/modules/creative/creative-studio.visuals";
import type { CreativeProjectType } from "@/modules/creative/creative-enquiry.types";
import type { YoutubePackageId } from "@/modules/creative/creative-pricing.data";

export type EnquiryArtSpec = {
  src: string;
  alt: string;
  useProcessGif?: boolean;
};

const DEFAULT: EnquiryArtSpec = {
  src: CREATIVE_STUDIO_VISUALS.heroFolklore,
  alt: "Folklore scene with guru and child at campfire — Veyomint animation style",
};

const BY_PROJECT: Record<CreativeProjectType, EnquiryArtSpec> = {
  full_animation_production: {
    src: CREATIVE_STUDIO_VISUALS.featuredHorror,
    alt: "Dramatic animated scene — full production reference",
    useProcessGif: true,
  },
  animation_only: {
    src: CREATIVE_STUDIO_VISUALS.featuredMyth,
    alt: "Mythic animated wide scene",
    useProcessGif: true,
  },
  story_writing_only: {
    src: CREATIVE_STUDIO_VISUALS.featuredFolklore,
    alt: "Lantern storyteller under banyan tree",
  },
  script_dialogue_only: {
    src: CREATIVE_STUDIO_VISUALS.featuredFolklore,
    alt: "Storytelling scene for script development",
  },
  story_plus_script: {
    src: CREATIVE_STUDIO_VISUALS.featuredMyth,
    alt: "Mythology-inspired animation scene",
  },
  voice_over_only: {
    src: CREATIVE_STUDIO_VISUALS.featuredFolklore,
    alt: "Narrative animation still for voice-over projects",
  },
  character_design_rigging: {
    src: CREATIVE_STUDIO_VISUALS.characterSheet,
    alt: "Indian village character development sheet",
  },
  editing_post_production: {
    src: CREATIVE_STUDIO_VISUALS.heroFolklore,
    alt: "Campfire scene — post-production finishing",
  },
  help_me_choose: {
    src: CREATIVE_STUDIO_VISUALS.heroFolklore,
    alt: "Veyomint animation studio folklore art",
  },
};

export function enquiryArtForProject(projectType: CreativeProjectType | null, step: 1 | 2 | 3): EnquiryArtSpec {
  if (!projectType) return DEFAULT;
  const base = BY_PROJECT[projectType];
  if (step === 2 && base.useProcessGif) {
    return {
      src: CREATIVE_STUDIO_VISUALS.processGif,
      alt: "Lantern storyteller in emerald grove — production in progress",
      useProcessGif: true,
    };
  }
  if (step === 3) {
    return {
      src: CREATIVE_STUDIO_VISUALS.featuredFolklore,
      alt: "Review your animation brief — storyteller scene",
    };
  }
  return base;
}

export function packageBannerArt(_packageId: YoutubePackageId | undefined): EnquiryArtSpec {
  return {
    src: CREATIVE_STUDIO_VISUALS.featuredSprite,
    alt: "Three Indian animated story worlds — package production",
  };
}

export { CREATIVE_STUDIO_VISUALS };