import {
  CREATIVE_ANIMATION_SKILLS,
  CREATIVE_SOFTWARE_TOOLS,
} from "@/modules/creative/creative-tools.data";
import {
  TECHNOLOGY_AI_PILLS,
  TECHNOLOGY_ENGINEERING_PILLS,
} from "@/modules/technology/technology-stack.data";

/** Homepage hero toolkit — single marquee (technology + creative software + craft skills). */
export type HomeToolkitItem = {
  id: string;
  name: string;
  iconSrc?: string;
};

function toolkitIdFromIconSrc(iconSrc: string): string {
  const match = /\/([^/]+)\.svg$/u.exec(iconSrc);
  const slug = match?.[1];
  if (!slug) {
    throw new Error(`Invalid toolkit icon path: ${iconSrc}`);
  }
  return slug;
}

function iconToolkitItem(name: string, iconSrc: string): HomeToolkitItem {
  return { id: toolkitIdFromIconSrc(iconSrc), name, iconSrc };
}

const SKILL_ID_BY_LABEL: Record<string, string> = {
  Storyboarding: "storyboarding",
  "Character Design": "character-design",
  "2D Rigging": "rigging",
  "Lip-Sync": "lip-sync",
  Compositing: "compositing",
  "Sound Design": "sound-design",
};

const HOME_TOOLKIT_SKILLS: HomeToolkitItem[] = [
  ...CREATIVE_ANIMATION_SKILLS.map((skill) => ({
    id: SKILL_ID_BY_LABEL[skill.label] ?? skill.label.toLowerCase().replace(/\s+/gu, "-"),
    name: skill.label,
  })),
  { id: "motion-graphics", name: "Motion Graphics" },
];

export const HOME_TOOLKIT_ITEMS: HomeToolkitItem[] = [
  ...TECHNOLOGY_ENGINEERING_PILLS.map((pill) => iconToolkitItem(pill.name, pill.iconSrc)),
  ...TECHNOLOGY_AI_PILLS.map((pill) => iconToolkitItem(pill.name, pill.iconSrc)),
  ...CREATIVE_SOFTWARE_TOOLS.map((tool) => iconToolkitItem(tool.name, tool.iconSrc)),
  ...HOME_TOOLKIT_SKILLS,
];