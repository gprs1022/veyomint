export type AcademyToolItem = {
  id: string;
  name: string;
  iconSrc?: string;
};

/** Confirmed in published Animation curriculum (seed + module copy). */
export const ACADEMY_TOOLS_TAUGHT: AcademyToolItem[] = [
  { id: "adobe-animate", name: "Adobe Animate", iconSrc: "/marketing/creative/tools/adobe-animate.svg" },
  {
    id: "after-effects",
    name: "After Effects",
    iconSrc: "/marketing/creative/tools/adobe-after-effects.svg",
  },
  { id: "blender", name: "Blender", iconSrc: "/marketing/creative/tools/blender.svg" },
  { id: "media-encoder", name: "Media Encoder", iconSrc: "/marketing/creative/tools/adobe-media-encoder.svg" },
  { id: "audition", name: "Adobe Audition", iconSrc: "/marketing/creative/tools/adobe-audition.svg" },
];

const TECH_TOOL_ICON = (slug: string) => `/marketing/technology/tools/${slug}.svg` as const;
const CREATIVE_TOOL_ICON = (slug: string) => `/marketing/creative/tools/${slug}.svg` as const;

/** Roadmap shortlist — not sold as courses yet. */
export const ACADEMY_TOOLS_PLANNED: AcademyToolItem[] = [
  { id: "chatgpt", name: "ChatGPT", iconSrc: TECH_TOOL_ICON("chatgpt") },
  { id: "claude", name: "Claude", iconSrc: TECH_TOOL_ICON("claude") },
  { id: "gemini", name: "Gemini", iconSrc: TECH_TOOL_ICON("gemini") },
  { id: "n8n", name: "n8n", iconSrc: TECH_TOOL_ICON("n8n") },
  { id: "python", name: "Python", iconSrc: TECH_TOOL_ICON("python") },
  { id: "github", name: "GitHub", iconSrc: TECH_TOOL_ICON("github") },
  { id: "vscode", name: "VS Code", iconSrc: TECH_TOOL_ICON("vscode") },
  { id: "flutter", name: "Flutter", iconSrc: TECH_TOOL_ICON("flutter") },
  { id: "figma", name: "Figma", iconSrc: TECH_TOOL_ICON("figma") },
  { id: "photoshop", name: "Photoshop", iconSrc: CREATIVE_TOOL_ICON("adobe-photoshop") },
  { id: "illustrator", name: "Illustrator", iconSrc: CREATIVE_TOOL_ICON("adobe-illustrator") },
];

const TOOL_BY_ID = new Map(
  [...ACADEMY_TOOLS_TAUGHT, ...ACADEMY_TOOLS_PLANNED].map((t) => [t.id, t] as const),
);

export function resolveAcademyTools(ids: readonly string[]): AcademyToolItem[] {
  return ids.flatMap((id) => {
    const tool = TOOL_BY_ID.get(id);
    return tool ? [tool] : [];
  });
}