import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedFaqs } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqPageJsonLd } from "@/lib/seo/schema";
import { PageHeader } from "@/components/layout/PageHeader";
import { FaqAccordion } from "@/components/home/HomeInteractiveSections";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = buildPageMetadata({
  title: "FAQs",
  description:
    "Frequently asked questions about Veyomint Technology Studio, Creator Studio, and Veyomint Academy.",
  path: "/faqs",
});

export default async function FaqsPage({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string }>;
}) {
  const params = await searchParams;
  const activeScope = params.scope ?? "all";
  const faqs = await getPublishedFaqs(activeScope);

  return (
    <main className="mx-auto max-w-4xl px-4 pb-24 sm:px-6 lg:px-8">
      <JsonLd data={buildFaqPageJsonLd(faqs)} />
      <PageHeader
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "FAQs" }]}
        label="FAQ"
        title="Questions, answered."
        lead="How our studios work, and what you get inside the Academy."
      >
        <nav aria-label="FAQ topics" className="flex flex-wrap gap-2">
          {[
            { key: "all", label: "All" },
            { key: "studio", label: "Studios" },
            { key: "academy", label: "Academy" },
          ].map((tab) => (
            <Link
              key={tab.key}
              href={tab.key === "all" ? "/faqs" : `/faqs?scope=${tab.key}`}
              aria-current={activeScope === tab.key ? "page" : undefined}
              className="filter-chip"
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      </PageHeader>

      {faqs.length === 0 ? (
        <p className="border-t border-[var(--border-subtle)] py-16 text-center text-[var(--text-secondary)]">
          No questions published for this topic yet.
        </p>
      ) : (
        <FaqAccordion faqs={faqs} />
      )}
    </main>
  );
}
