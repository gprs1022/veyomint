import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { PortfolioGridView } from "@/components/cms/PortfolioGridView";

export const metadata: Metadata = buildPageMetadata({
  title: "Animation & Creative Portfolio",
  description:
    "2D/3D character animation, rigging pipelines, and creative storytelling by Veyomint Creator Studio.",
  path: "/portfolio/animation",
});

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
