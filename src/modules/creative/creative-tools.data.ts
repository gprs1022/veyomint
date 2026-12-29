import type { LucideIcon } from "lucide-react";
import {
  Clapperboard,
  Layers,
  Mic,
  Paintbrush,
  PenLine,
  Scissors,
  User,
  Users,
} from "lucide-react";

export type CreativeSoftwareTool = {
  name: string;
  iconSrc: string;
};

export const CREATIVE_SOFTWARE_TOOLS: CreativeSoftwareTool[] = [
  { name: "Adobe Animate", iconSrc: "/marketing/creative/tools/adobe-animate.svg" },
  { name: "After Effects", iconSrc: "/marketing/creative/tools/adobe-after-effects.svg" },
  { name: "Adobe Illustrator", iconSrc: "/marketing/creative/tools/adobe-illustrator.svg" },
  { name: "Adobe Photoshop", iconSrc: "/marketing/creative/tools/adobe-photoshop.svg" },
  { name: "Media Encoder", iconSrc: "/marketing/creative/tools/adobe-media-encoder.svg" },
  { name: "Adobe Audition", iconSrc: "/marketing/creative/tools/adobe-audition.svg" },
  { name: "Blender", iconSrc: "/marketing/creative/tools/blender.svg" },
  { name: "Filmora", iconSrc: "/marketing/creative/tools/filmora.svg" },
];

export type CreativeSkill = { label: string; icon: LucideIcon };

export const CREATIVE_ANIMATION_SKILLS: CreativeSkill[] = [
  { label: "Storyboarding", icon: PenLine },
  { label: "Character Design", icon: User },
  { label: "2D Rigging", icon: Users },
  { label: "Background Painting", icon: Paintbrush },
  { label: "Lip-Sync", icon: Mic },
  { label: "Compositing", icon: Layers },
  { label: "Sound Design", icon: Scissors },
];