import type { Metadata } from "next";
import { PortfolioGridView } from "@/components/cms/PortfolioGridView";

export const metadata: Metadata = {
  title: "App Portfolio",
  description: "Cross-platform Flutter and native Android mobile applications engineered by Veyomint.",
};

export default function AppPortfolioPage() {
  return (
    <PortfolioGridView
      category="apps"
      title="Mobile App Portfolio"
      description="Android and cross-platform Flutter products engineered for offline reliability and smooth UI."
    />
  );
}
