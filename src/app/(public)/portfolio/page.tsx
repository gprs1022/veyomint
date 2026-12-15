import type { Metadata } from "next";
import { PortfolioGridView } from "@/components/cms/PortfolioGridView";

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "Mobile apps, full-stack web platforms, and 2D/3D animation showcases crafted by Veyomint.",
};

export default function PortfolioHubPage() {
  return (
    <PortfolioGridView
      title="Selected Engineering & Animation Work"
      description="Transparent case studies across mobile engineering, web platforms, and 2D/3D storytelling."
    />
  );
}
