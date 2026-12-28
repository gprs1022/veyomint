import type { CreativeProjectType } from "@/modules/creative/creative-enquiry.types";

export const PROJECT_TYPE_CARDS: {
  value: CreativeProjectType;
  label: string;
  helper?: string;
}[] = [
  { value: "full_animation_production", label: "Full Animation Production" },
  { value: "animation_only", label: "Animation Only" },
  {
    value: "story_writing_only",
    label: "Story Writing Only",
    helper: "Develop the plot, characters and story arc.",
  },
  {
    value: "script_dialogue_only",
    label: "Script & Dialogue Only",
    helper: "Turn your existing story into scenes, dialogue and narration.",
  },
  {
    value: "story_plus_script",
    label: "Story + Script",
    helper: "Develop the story and deliver a production-ready script.",
  },
  { value: "voice_over_only", label: "Voice-over Only" },
  { value: "character_design_rigging", label: "Character Design / Rigging Only" },
  { value: "editing_post_production", label: "Editing / Post-production Only" },
  { value: "help_me_choose", label: "Help Me Choose" },
];

export const PROJECT_PURPOSE_LABELS: Record<string, string> = {
  youtube_narrative: "YouTube narrative",
  brand_explainer: "Brand explainer",
  social_ad: "Social ad",
  other: "Other",
};

export const TECHNIQUE_LABELS: Record<string, string> = {
  "2d_character": "2D Character Animation",
  "3d_animation": "3D Animation",
  motion_graphics: "Motion Graphics",
  help_me_choose: "Help me choose",
};

export const GENRE_LABELS: Record<string, string> = {
  horror_suspense: "Horror & Suspense",
  moral_stories: "Moral Stories",
  indian_folklore: "Indian Folklore",
  mythology: "Mythology",
  devotional: "Devotional",
  kids_education: "Kids & Education",
  comedy: "Comedy",
  brand_explainer: "Brand / Explainer",
  other: "Other",
};

export const LANGUAGE_LABELS: Record<string, string> = {
  hindi: "Hindi",
  english: "English",
  hinglish: "Hinglish",
  regional: "Regional language",
};

export const DELIVERABLE_LABELS: Record<string, string> = {
  story_writing: "Story Writing",
  script_dialogue: "Script & Dialogue",
  storyboarding: "Storyboarding",
  character_design: "Character Design",
  background_design: "Background Design",
  voice_over: "Voice-over",
  rigging: "Rigging",
  animation_lipsync: "Animation & Lip-Sync",
  editing: "Editing",
  music_sfx: "Music & SFX",
  thumbnail: "Thumbnail",
  subtitles: "Subtitles",
};

export const PROJECT_TYPE_LABELS = Object.fromEntries(
  PROJECT_TYPE_CARDS.map((c) => [c.value, c.label]),
) as Record<CreativeProjectType, string>;