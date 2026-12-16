import type { Metadata } from "next";
import { PortfolioGridView } from "@/components/cms/PortfolioGridView";

export const metadata: Metadata = {
  title: "Animation & Creative Portfolio",
  description: "2D/3D character animation, rigging pipelines, and creative storytelling by Veyomint Creator Studio.",
};

export default async function AnimationPortfolioPage({
  searchParams,
}: {
  searchParams: Promise<{ discipline?: string }>;
}) {
  const { discipline } = await searchParams;
  return (
    <PortfolioGridView
      category="animation"
      discipline={discipline}
      title="Animation & Creative Portfolio"
      description="Character animation, storyboarding, custom rig libraries, and sound-synced narrative films from Veyomint Creator Studio."
    />
  );
}
