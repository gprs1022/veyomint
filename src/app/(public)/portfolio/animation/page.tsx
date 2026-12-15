import type { Metadata } from "next";
import { PortfolioGridView } from "@/components/cms/PortfolioGridView";

export const metadata: Metadata = {
  title: "Animation & Creative Portfolio",
  description: "2D/3D character animation, Blender pipelines, and creative storytelling by Veyomint Creator Studio.",
};

export default function AnimationPortfolioPage() {
  return (
    <PortfolioGridView
      category="animation"
      title="Animation & Creative Portfolio"
      description="Character animation, Blender staging, motion graphics, and sound-synced video storytelling."
    />
  );
}
