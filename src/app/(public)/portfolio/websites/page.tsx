import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { PortfolioGridView } from "@/components/cms/PortfolioGridView";

export const metadata: Metadata = buildPageMetadata({
  title: "Website & Web Platform Portfolio",
  description:
    "Full-stack Next.js, TypeScript, and PostgreSQL web platforms engineered by Veyomint.",
  path: "/portfolio/websites",
});

export default function WebsitePortfolioPage() {
  return (
    <PortfolioGridView
      category="websites"
      title="Website & Web Platform Portfolio"
      description="SEO-optimized Next.js applications, custom admin portals, and scalable PostgreSQL systems."
    />
  );
}
