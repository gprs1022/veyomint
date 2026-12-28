export const CREATIVE_PROJECT_TYPES = [
  "full_animation_production",
  "animation_only",
  "story_writing_only",
  "script_dialogue_only",
  "story_plus_script",
  "voice_over_only",
  "character_design_rigging",
  "editing_post_production",
  "help_me_choose",
] as const;

export type CreativeProjectType = (typeof CREATIVE_PROJECT_TYPES)[number];

export const ANIMATION_TECHNIQUES = [
  "2d_character",
  "3d_animation",
  "motion_graphics",
  "help_me_choose",
] as const;

export type AnimationTechnique = (typeof ANIMATION_TECHNIQUES)[number];

export const GENRE_OPTIONS = [
  "horror_suspense",
  "moral_stories",
  "indian_folklore",
  "mythology",
  "devotional",
  "kids_education",
  "comedy",
  "brand_explainer",
  "other",
] as const;

export type GenreOption = (typeof GENRE_OPTIONS)[number];

export const LANGUAGE_OPTIONS = ["hindi", "english", "hinglish", "regional"] as const;
export type LanguageOption = (typeof LANGUAGE_OPTIONS)[number];

export const PROJECT_PURPOSES = ["youtube_narrative", "brand_explainer", "social_ad", "other"] as const;
export type ProjectPurpose = (typeof PROJECT_PURPOSES)[number];

export const DELIVERABLE_OPTIONS = [
  "story_writing",
  "script_dialogue",
  "storyboarding",
  "character_design",
  "background_design",
  "voice_over",
  "rigging",
  "animation_lipsync",
  "editing",
  "music_sfx",
  "thumbnail",
  "subtitles",
] as const;

export type DeliverableOption = (typeof DELIVERABLE_OPTIONS)[number];

export const BUDGET_MODES = [
  "per_minute",
  "total_project",
  "per_story",
  "per_script",
  "per_episode",
  "per_character",
  "help_estimate",
] as const;

export type BudgetMode = (typeof BUDGET_MODES)[number];

export const NOT_SURE = "not_sure_yet" as const;

export type PreferredContact = "email" | "whatsapp";

/** Step 2 field keys used in the matrix */
export type CreativeFieldKey =
  | "technique"
  | "projectPurpose"
  | "genre"
  | "brandAudienceGoal"
  | "language"
  | "regionalLanguage"
  | "videoCount"
  | "runtimePerVideo"
  | "platform"
  | "deadline"
  | "deliverables"
  | "referenceStyle"
  | "clientAssets"
  | "targetAudience"
  | "ideaStatus"
  | "targetRuntimeOrWords"
  | "storyCount"
  | "storyOutlineStatus"
  | "scriptLanguage"
  | "narrationPreference"
  | "scriptCount"
  | "ideaOrTheme"
  | "episodeCount"
  | "narratorOrCharacterVoices"
  | "voiceCount"
  | "scriptLength"
  | "deliveryDate"
  | "characterCount"
  | "artStyle"
  | "turnaroundRig"
  | "characterReference"
  | "sourceFootage"
  | "finalDuration"
  | "editingNeeds"
  | "aspectRatio"
  | "projectBrief"
  | "referenceLink"
  | "budgetMode"
  | "budgetAmount"
  | "budgetRate";

export type CreativeBriefValues = Partial<
  Record<CreativeFieldKey, string | string[]>
> & {
  projectType?: CreativeProjectType;
};

export type CreativeEnquiryWizardState = {
  projectType: CreativeProjectType | null;
  brief: CreativeBriefValues;
  name: string;
  email: string;
  phone: string;
  preferredContact: PreferredContact;
  companyOrChannel: string;
  additionalNotes: string;
  serviceSlug?: string;
  youtubePackageId?: string;
};