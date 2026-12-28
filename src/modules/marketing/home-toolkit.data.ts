/** Homepage hero toolkit — single marquee row (tools + software + skills). */
export type HomeToolkitItem = {
  id: string;
  name: string;
  iconSrc?: string;
};

export const HOME_TOOLKIT_ITEMS: HomeToolkitItem[] = [
  { id: "nextjs", name: "Next.js" },
  { id: "typescript", name: "TypeScript" },
  { id: "postgresql", name: "PostgreSQL" },
  { id: "flutter", name: "Flutter" },
  { id: "kotlin", name: "Kotlin" },
  { id: "prisma", name: "Prisma" },
  { id: "razorpay", name: "Razorpay" },
  { id: "vscode", name: "VS Code" },
  { id: "adobe-animate", name: "Adobe Animate", iconSrc: "/marketing/creative/tools/adobe-animate.svg" },
  { id: "after-effects", name: "After Effects" },
  { id: "blender", name: "Blender", iconSrc: "/marketing/creative/tools/blender.svg" },
  { id: "photoshop", name: "Adobe Photoshop", iconSrc: "/marketing/creative/tools/adobe-photoshop.svg" },
  { id: "illustrator", name: "Illustrator", iconSrc: "/marketing/creative/tools/adobe-illustrator.svg" },
  { id: "media-encoder", name: "Media Encoder", iconSrc: "/marketing/creative/tools/adobe-media-encoder.svg" },
  { id: "storyboarding", name: "Storyboarding" },
  { id: "character-design", name: "Character Design" },
  { id: "rigging", name: "2D Rigging" },
  { id: "lip-sync", name: "Lip-Sync" },
  { id: "compositing", name: "Compositing" },
  { id: "sound-design", name: "Sound Design" },
  { id: "motion-graphics", name: "Motion Graphics" },
];