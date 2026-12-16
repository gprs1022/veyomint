import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { PortfolioGridView } from "@/components/cms/PortfolioGridView";

export const metadata: Metadata = buildPageMetadata({
  title: "Mobile App Portfolio",
  description:
    "Cross-platform Flutter and native Android mobile applications engineered by Veyomint.",
  path: "/portfolio/apps",
});

export default function AppPortfolioPage() {
  return (
    <PortfolioGridView
      category="apps"
      title="Mobile App Portfolio"
      description="Android and cross-platform Flutter products engineered for offline reliability and smooth UI."
    />
  );
}
