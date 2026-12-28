import type { BudgetMode, CreativeProjectType } from "@/modules/creative/creative-enquiry.types";
import { allowedBudgetModes } from "@/modules/creative/creative-enquiry.fields";

export const BUDGET_MODE_LABELS: Record<BudgetMode, string> = {
  per_minute: "₹ per finished minute",
  total_project: "Total project budget",
  per_story: "₹ per story",
  per_script: "₹ per script",
  per_episode: "₹ per episode",
  per_character: "₹ per character",
  help_estimate: "Help me estimate",
};

export function buildBudgetTierToken(
  projectType: CreativeProjectType,
  budgetMode: string,
  budgetRate: string,
  budgetAmount: string,
  packageService?: string,
): string {
  if (packageService) return `package:${packageService}`;
  if (budgetMode === "help_estimate") return "help_estimate";
  const rate = budgetRate.trim();
  const total = budgetAmount.trim();
  if (budgetMode === "per_minute" && rate) return `per_minute:${rate}`;
  if (budgetMode === "per_story" && rate) return `per_story:${rate}`;
  if (budgetMode === "per_script" && rate) return `per_script:${rate}`;
  if (budgetMode === "per_episode" && rate) return `per_episode:${rate}`;
  if (budgetMode === "per_character" && rate) return `per_character:${rate}`;
  if (total) return `total:${total}`;
  return allowedBudgetModes(projectType).includes(budgetMode) ? budgetMode : "help_estimate";
}

export function formatStatedBudgetSummary(
  budgetMode: string,
  budgetRate: string,
  budgetAmount: string,
  videoCount?: string,
  runtimePerVideo?: string,
  storyCount?: string,
  scriptCount?: string,
  episodeCount?: string,
  characterCount?: string,
): string | null {
  if (budgetMode === "help_estimate") return "Help me estimate";
  const rate = Number(budgetRate.replace(/[^\d.]/g, ""));
  const total = Number(budgetAmount.replace(/[^\d.]/g, ""));
  if (budgetMode === "per_minute" && rate > 0) {
    const mins =
      Number(runtimePerVideo?.replace(/[^\d.]/g, "") || 0) * Number(videoCount?.replace(/[^\d.]/g, "") || 1);
    const calc = mins > 0 ? rate * mins : null;
    const base = `₹${rate.toLocaleString("en-IN")} per finished minute`;
    if (calc && calc > 0) {
      return `${base} — Your stated budget: ₹${Math.round(calc).toLocaleString("en-IN")} (estimate from your inputs)`;
    }
    return base;
  }
  if (budgetMode === "per_story" && rate > 0) {
    const n = Number(storyCount?.replace(/[^\d.]/g, "") || 1);
    const calc = rate * n;
    return `₹${rate.toLocaleString("en-IN")} per story — Your stated budget: ₹${Math.round(calc).toLocaleString("en-IN")}`;
  }
  if (budgetMode === "per_script" && rate > 0) {
    const n = Number(scriptCount?.replace(/[^\d.]/g, "") || 1);
    const calc = rate * n;
    return `₹${rate.toLocaleString("en-IN")} per script — Your stated budget: ₹${Math.round(calc).toLocaleString("en-IN")}`;
  }
  if (budgetMode === "per_episode" && rate > 0) {
    const n = Number(episodeCount?.replace(/[^\d.]/g, "") || 1);
    const calc = rate * n;
    return `₹${rate.toLocaleString("en-IN")} per episode — Your stated budget: ₹${Math.round(calc).toLocaleString("en-IN")}`;
  }
  if (budgetMode === "per_character" && rate > 0) {
    const n = Number(characterCount?.replace(/[^\d.]/g, "") || 1);
    const calc = rate * n;
    return `₹${rate.toLocaleString("en-IN")} per character — Your stated budget: ₹${Math.round(calc).toLocaleString("en-IN")}`;
  }
  if (total > 0) {
    return `Your stated budget: ₹${Math.round(total).toLocaleString("en-IN")}`;
  }
  return null;
}