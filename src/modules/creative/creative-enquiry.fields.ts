import type { CreativeFieldKey, CreativeProjectType } from "@/modules/creative/creative-enquiry.types";

/** Which step-2 fields render per project type (per IMP-023 matrix). */
export const FIELDS_BY_PROJECT_TYPE: Record<CreativeProjectType, readonly CreativeFieldKey[]> = {
  full_animation_production: [
    "technique",
    "projectPurpose",
    "genre",
    "brandAudienceGoal",
    "videoCount",
    "runtimePerVideo",
    "platform",
    "deadline",
    "deliverables",
    "referenceLink",
    "budgetMode",
    "budgetRate",
    "budgetAmount",
  ],
  animation_only: [
    "technique",
    "runtimePerVideo",
    "videoCount",
    "referenceStyle",
    "clientAssets",
    "referenceLink",
    "budgetMode",
    "budgetRate",
    "budgetAmount",
  ],
  story_writing_only: [
    "genre",
    "language",
    "regionalLanguage",
    "targetAudience",
    "ideaStatus",
    "targetRuntimeOrWords",
    "storyCount",
    "budgetMode",
    "budgetAmount",
  ],
  script_dialogue_only: [
    "storyOutlineStatus",
    "targetRuntimeOrWords",
    "scriptLanguage",
    "regionalLanguage",
    "narrationPreference",
    "scriptCount",
    "budgetMode",
    "budgetAmount",
  ],
  story_plus_script: [
    "ideaOrTheme",
    "genre",
    "language",
    "regionalLanguage",
    "targetRuntimeOrWords",
    "episodeCount",
    "budgetMode",
    "budgetAmount",
  ],
  voice_over_only: [
    "language",
    "regionalLanguage",
    "narratorOrCharacterVoices",
    "voiceCount",
    "scriptLength",
    "deliveryDate",
    "budgetMode",
    "budgetAmount",
  ],
  character_design_rigging: [
    "characterCount",
    "artStyle",
    "turnaroundRig",
    "characterReference",
    "referenceLink",
    "budgetMode",
    "budgetAmount",
  ],
  editing_post_production: [
    "sourceFootage",
    "finalDuration",
    "editingNeeds",
    "aspectRatio",
    "budgetMode",
    "budgetAmount",
  ],
  help_me_choose: ["projectBrief", "referenceLink", "budgetMode", "budgetAmount"],
};

export function fieldsForProjectType(projectType: CreativeProjectType): readonly CreativeFieldKey[] {
  return FIELDS_BY_PROJECT_TYPE[projectType];
}

export function shouldShowGenreField(brief: { projectPurpose?: string; genre?: string }): boolean {
  const purpose = brief.projectPurpose;
  if (purpose === "brand_explainer") return false;
  return true;
}

export function allowedBudgetModes(projectType: CreativeProjectType): string[] {
  switch (projectType) {
    case "full_animation_production":
    case "animation_only":
    case "editing_post_production":
      return ["per_minute", "total_project", "help_estimate"];
    case "story_writing_only":
      return ["per_story", "total_project", "help_estimate"];
    case "script_dialogue_only":
      return ["per_script", "total_project", "help_estimate"];
    case "story_plus_script":
      return ["per_episode", "total_project", "help_estimate"];
    case "character_design_rigging":
      return ["per_character", "total_project", "help_estimate"];
    case "voice_over_only":
    case "help_me_choose":
      return ["total_project", "help_estimate"];
    default:
      return ["help_estimate"];
  }
}

export function pickBriefForProject(
  projectType: CreativeProjectType,
  brief: Partial<Record<CreativeFieldKey, string | string[]>>,
): Partial<Record<CreativeFieldKey, string | string[]>> {
  const allowed = new Set(fieldsForProjectType(projectType));
  const out: Partial<Record<CreativeFieldKey, string | string[]>> = {};
  for (const key of allowed) {
    const val = brief[key];
    if (val !== undefined && val !== "" && !(Array.isArray(val) && val.length === 0)) {
      out[key] = val;
    }
  }
  return out;
}