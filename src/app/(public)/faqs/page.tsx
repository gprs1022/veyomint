import type { Metadata } from "next";
import { getPublishedFaqs } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqPageJsonLd } from "@/lib/seo/schema";
import { PageHeader } from "@/components/layout/PageHeader";
import { JsonLd } from "@/components/seo/JsonLd";
import { FaqsExplorer } from "@/components/faqs/FaqsExplorer";

export const metadata: Metadata = buildPageMetadata({
  title: "FAQs",
  description:
    "Searchable FAQs for Veyomint Technology Studio, Creator Studio, Creative Store, hire team, and Academy.",
  path: "/faqs",
});

export default async function FaqsPage() {
  const faqs = await getPublishedFaqs();

  return (
    <main className="mx-auto max-w-4xl px-4 pb-24 sm:px-6 lg:px-8">
      <JsonLd data={buildFaqPageJsonLd(faqs)} />
      <PageHeader
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "FAQs" }]}
        label="FAQ"
        title="Questions, answered."
        lead="Search by topic — studios, Store licensing, hiring creators, and Academy access."
      />
      <FaqsExplorer faqs={faqs} />
    </main>
  );
}