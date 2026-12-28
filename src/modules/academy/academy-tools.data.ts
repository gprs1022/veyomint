export type AcademyToolItem = {
  id: string;
  name: string;
  iconSrc?: string;
};

/** Confirmed in published Animation curriculum (seed + module copy). */
export const ACADEMY_TOOLS_TAUGHT: AcademyToolItem[] = [
  { id: "adobe-animate", name: "Adobe Animate", iconSrc: "/marketing/creative/tools/adobe-animate.svg" },
  { id: "after-effects", name: "After Effects" },
  { id: "blender", name: "Blender", iconSrc: "/marketing/creative/tools/blender.svg" },
  { id: "media-encoder", name: "Media Encoder", iconSrc: "/marketing/creative/tools/adobe-media-encoder.svg" },
  { id: "audition", name: "Adobe Audition", iconSrc: "/marketing/creative/tools/adobe-audition.svg" },
];

/** Roadmap shortlist — not sold as courses yet. */
export const ACADEMY_TOOLS_PLANNED: AcademyToolItem[] = [
  { id: "chatgpt", name: "ChatGPT" },
  { id: "claude", name: "Claude" },
  { id: "gemini", name: "Gemini" },
  { id: "n8n", name: "n8n" },
  { id: "python", name: "Python" },
  { id: "github", name: "GitHub" },
  { id: "vscode", name: "VS Code" },
  { id: "flutter", name: "Flutter" },
  { id: "figma", name: "Figma" },
  { id: "photoshop", name: "Photoshop", iconSrc: "/marketing/creative/tools/adobe-photoshop.svg" },
  { id: "illustrator", name: "Illustrator", iconSrc: "/marketing/creative/tools/adobe-illustrator.svg" },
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