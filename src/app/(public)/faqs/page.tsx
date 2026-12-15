import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedFaqs } from "@/modules/cms/cms.repo";

export const metadata: Metadata = {
  title: "FAQs",
  description: "Frequently asked questions about Veyomint Studios and Veyomint Academy.",
};

export default async function FaqsPage({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string }>;
}) {
  const params = await searchParams;
  const activeScope = params.scope ?? "all";
  const faqs = await getPublishedFaqs(activeScope);

  return (
    <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold sm:text-4xl">Frequently Asked Questions</h1>
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { key: "all", label: "All" },
          { key: "studio", label: "Studios" },
          { key: "academy", label: "Academy" },
        ].map((tab) => (
          <Link
            key={tab.key}
            href={tab.key === "all" ? "/faqs" : `/faqs?scope=${tab.key}`}
            className={`rounded-lg border px-4 py-2 text-sm font-medium ${
              activeScope === tab.key
                ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-200"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <div className="mt-8 space-y-4">
        {faqs.map((faq) => (
          <div
            key={faq.id}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
          >
            <h2 className="text-base font-semibold">{faq.question}</h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">{faq.answer}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
