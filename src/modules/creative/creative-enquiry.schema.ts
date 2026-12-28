import { z } from "zod";
import {
  type CreativeEnquiryWizardState,
  type CreativeFieldKey,
  type CreativeProjectType,
} from "@/modules/creative/creative-enquiry.types";
import {
  DELIVERABLE_LABELS,
  GENRE_LABELS,
  LANGUAGE_LABELS,
  PROJECT_TYPE_LABELS,
  PROJECT_PURPOSE_LABELS,
  TECHNIQUE_LABELS,
} from "@/modules/creative/creative-enquiry.options";
import { fieldsForProjectType, pickBriefForProject } from "@/modules/creative/creative-enquiry.fields";
import {
  buildBudgetTierToken,
  formatStatedBudgetSummary,
} from "@/modules/creative/creative-enquiry.budget";
import type { YoutubePackageId } from "@/modules/creative/creative-pricing.data";

export function validateStep1(projectType: CreativeProjectType | null): string | null {
  if (!projectType) return "Select what you need to continue.";
  return null;
}

export function validateStep2(
  projectType: CreativeProjectType,
  brief: CreativeEnquiryWizardState["brief"],
): Record<string, string> {
  const errors: Record<string, string> = {};
  const keys = fieldsForProjectType(projectType);

  for (const key of keys) {
    if (key === "referenceLink" || key === "brandAudienceGoal" || key === "characterReference") continue;
    if (key === "regionalLanguage" && brief.language !== "regional") continue;
    if (key === "genre" && brief.projectPurpose === "brand_explainer") continue;

    const val = brief[key];
    if (key === "budgetRate") {
      const mode = String(brief.budgetMode ?? "");
      if (!mode.startsWith("per_")) continue;
      if (!val || String(val).trim() === "") errors.budgetRate = "Enter your rate in ₹.";
      continue;
    }
    if (key === "budgetAmount" && brief.budgetMode === "help_estimate") continue;
    if (key === "deliverables") {
      if (!Array.isArray(val) || val.length === 0) errors.deliverables = "Select at least one deliverable.";
      continue;
    }
    if (key === "budgetMode") {
      if (!val || val === "") errors.budgetMode = "Select a budget option.";
      continue;
    }
    if (key === "budgetAmount") {
      if (brief.budgetMode === "total_project" && (!val || String(val).trim() === "")) {
        errors.budgetAmount = "Enter your budget amount or choose help me estimate.";
      }
      continue;
    }
    if (key === "projectBrief" && projectType === "help_me_choose") {
      if (!val || String(val).trim().length < 10) errors.projectBrief = "Add a short project brief (at least 10 characters).";
      continue;
    }
    if (!val || String(val).trim() === "") {
      errors[key] = "Required — choose an option or Not sure yet.";
    }
  }
  return errors;
}

export function validateStep3(state: Pick<CreativeEnquiryWizardState, "name" | "email" | "phone" | "preferredContact">): Record<string, string> {
  const errors: Record<string, string> = {};
  if (state.name.trim().length < 2) errors.name = "Enter your name.";
  if (state.preferredContact === "email" && !state.email.trim()) {
    errors.email = "Enter your email address.";
  } else if (state.preferredContact === "whatsapp" && !state.phone.trim()) {
    errors.phone = "Enter your WhatsApp number.";
  } else if (!state.email.trim() && !state.phone.trim()) {
    errors.email = "Enter email or WhatsApp so we can reply.";
  }
  if (state.email.trim()) {
    const e = z.string().email().safeParse(state.email.trim());
    if (!e.success) errors.email = "Enter a valid email address.";
  }
  return errors;
}

function labelValue(map: Record<string, string>, key: string | undefined): string {
  if (!key) return "";
  return map[key] ?? key.replace(/_/g, " ");
}

function briefLines(
  projectType: CreativeProjectType,
  brief: Partial<Record<CreativeFieldKey, string | string[]>>,
): string[] {
  const lines: string[] = [];
  const push = (label: string, value: string | string[] | undefined) => {
    if (value === undefined || value === "" || (Array.isArray(value) && value.length === 0)) return;
    if (Array.isArray(value)) {
      lines.push(`${label}: ${value.map((v) => labelValue(DELIVERABLE_LABELS, v)).join(", ")}`);
    } else {
      lines.push(`${label}: ${value}`);
    }
  };

  push("Technique", brief.technique ? labelValue(TECHNIQUE_LABELS, String(brief.technique)) : undefined);
  push(
    "Project format",
    brief.projectPurpose ? labelValue(PROJECT_PURPOSE_LABELS, String(brief.projectPurpose)) : undefined,
  );
  push("Genre", brief.genre ? labelValue(GENRE_LABELS, String(brief.genre)) : undefined);
  push("Audience goal", brief.brandAudienceGoal as string | undefined);
  push("Language", brief.language ? labelValue(LANGUAGE_LABELS, String(brief.language)) : undefined);
  push("Regional language", brief.regionalLanguage as string | undefined);
  push("Videos", brief.videoCount as string | undefined);
  push("Runtime per video", brief.runtimePerVideo as string | undefined);
  push("Platform", brief.platform as string | undefined);
  push("Deadline", brief.deadline as string | undefined);
  push("Deliverables", brief.deliverables);
  push("Reference style", brief.referenceStyle as string | undefined);
  push("Client assets", brief.clientAssets as string | undefined);
  push("Target audience", brief.targetAudience as string | undefined);
  push("Idea status", brief.ideaStatus as string | undefined);
  push("Runtime / word count", brief.targetRuntimeOrWords as string | undefined);
  push("Story count", brief.storyCount as string | undefined);
  push("Outline status", brief.storyOutlineStatus as string | undefined);
  push("Script language", brief.scriptLanguage as string | undefined);
  push("Narration preference", brief.narrationPreference as string | undefined);
  push("Script count", brief.scriptCount as string | undefined);
  push("Idea / theme", brief.ideaOrTheme as string | undefined);
  push("Episode count", brief.episodeCount as string | undefined);
  push("Voices", brief.narratorOrCharacterVoices as string | undefined);
  push("Voice count", brief.voiceCount as string | undefined);
  push("Script length", brief.scriptLength as string | undefined);
  push("Delivery date", brief.deliveryDate as string | undefined);
  push("Character count", brief.characterCount as string | undefined);
  push("Art style", brief.artStyle as string | undefined);
  push("Turnaround / rig", brief.turnaroundRig as string | undefined);
  push("Reference", brief.characterReference as string | undefined);
  push("Source footage", brief.sourceFootage as string | undefined);
  push("Final duration", brief.finalDuration as string | undefined);
  push("Editing needs", brief.editingNeeds as string | undefined);
  push("Aspect ratio", brief.aspectRatio as string | undefined);
  push("Brief", brief.projectBrief as string | undefined);
  push("Reference link", brief.referenceLink as string | undefined);

  const budgetSummary = formatStatedBudgetSummary(
    String(brief.budgetMode ?? ""),
    String(brief.budgetRate ?? ""),
    String(brief.budgetAmount ?? ""),
    String(brief.videoCount ?? ""),
    String(brief.runtimePerVideo ?? ""),
    String(brief.storyCount ?? ""),
    String(brief.scriptCount ?? ""),
    String(brief.episodeCount ?? ""),
    String(brief.characterCount ?? ""),
  );
  if (budgetSummary) lines.push(budgetSummary);

  return lines;
}

export function buildSubmissionPayload(state: CreativeEnquiryWizardState & { sourcePath: string }) {
  const projectType = state.projectType;
  if (!projectType) throw new Error("projectType required");

  const brief = pickBriefForProject(projectType, state.brief);
  const lines = [
    `Service: ${PROJECT_TYPE_LABELS[projectType]}`,
    ...briefLines(projectType, brief),
  ];
  if (state.serviceSlug) lines.push(`YouTube package ref: ${state.serviceSlug}`);
  if (state.companyOrChannel.trim()) lines.push(`Channel / company: ${state.companyOrChannel.trim()}`);
  if (state.additionalNotes.trim()) lines.push(`Notes: ${state.additionalNotes.trim()}`);

  let message = lines.join("\n");
  if (message.length > 4000) message = `${message.slice(0, 3980)}…`;

  const budgetTier = buildBudgetTierToken(
    projectType,
    String(brief.budgetMode ?? "help_estimate"),
    String(brief.budgetRate ?? ""),
    String(brief.budgetAmount ?? ""),
    state.serviceSlug,
  );

  const creativeBrief: Record<string, string | string[]> = {};
  for (const [k, v] of Object.entries(brief)) {
    if (v !== undefined && v !== "") creativeBrief[k] = v;
  }

  return {
    name: state.name.trim(),
    email: state.preferredContact === "email" ? state.email.trim() : state.email.trim(),
    phone: state.phone.trim(),
    inquiryType: "animation" as const,
    budgetTier,
    message,
    website: "",
    metadata: {
      studio: "creative" as const,
      serviceSlug: state.serviceSlug,
      sourcePath: state.sourcePath,
      creativeProjectType: projectType,
      youtubePackageId: state.youtubePackageId as YoutubePackageId | undefined,
      preferredContact: state.preferredContact,
      creativeBrief,
    },
  };
}

export const defaultWizardBrief = (): CreativeEnquiryWizardState["brief"] => ({
  budgetMode: "",
  deliverables: [],
});