import type { Metadata } from "next";
import { PortfolioGridView } from "@/components/cms/PortfolioGridView";

export const metadata: Metadata = {
  title: "Website Portfolio",
  description: "Full-stack Next.js, TypeScript, and PostgreSQL web platforms engineered by Veyomint.",
};

export default function WebsitePortfolioPage() {
  return (
    <PortfolioGridView
      category="websites"
      title="Website & Web Platform Portfolio"
      description="SEO-optimized Next.js applications, custom admin portals, and scalable PostgreSQL systems."
    />
  );
}
