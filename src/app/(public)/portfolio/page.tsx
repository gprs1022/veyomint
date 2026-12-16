import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { PortfolioGridView } from "@/components/cms/PortfolioGridView";

export const metadata: Metadata = buildPageMetadata({
  title: "Portfolio — Software, Web & 2D/3D Animation",
  description:
    "Mobile apps, full-stack web platforms, and 2D/3D animation showcases crafted by Veyomint.",
  path: "/portfolio",
});

export default function PortfolioHubPage() {
  return (
    <PortfolioGridView
      title="Selected Engineering & Animation Work"
      description="Transparent case studies across mobile engineering, web platforms, and 2D/3D storytelling."
    />
  );
}
