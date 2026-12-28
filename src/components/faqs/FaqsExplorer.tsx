"use client";

import { useMemo, useState } from "react";
import { FaqAccordion } from "@/components/home/HomeInteractiveSections";

export type FaqRow = {
  id: string;
  question: string;
  answer: string;
  scope: string;
};

type CategoryId =
  | "all"
  | "general"
  | "tech"
  | "animation"
  | "store"
  | "hire"
  | "academy";

const CATEGORIES: { id: CategoryId; label: string; scopes: string[] | null }[] = [
  { id: "all", label: "All topics", scopes: null },
  { id: "general", label: "General & global", scopes: ["general"] },
  { id: "tech", label: "Tech & AI services", scopes: ["studio", "technology"] },
  { id: "animation", label: "Animation & YouTube", scopes: ["creative", "animation"] },
  { id: "store", label: "Store & licensing", scopes: ["store"] },
  { id: "hire", label: "Hire team & creators", scopes: ["hire", "creators"] },
  { id: "academy", label: "Academy & certificates", scopes: ["academy"] },
];

function matchesCategory(scope: string, categoryId: CategoryId) {
  const cat = CATEGORIES.find((c) => c.id === categoryId);
  if (!cat || cat.scopes === null) return true;
  return cat.scopes.includes(scope);
}

export function FaqsExplorer({ faqs }: { faqs: FaqRow[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryId>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqs.filter((faq) => {
      if (!matchesCategory(faq.scope, category)) return false;
      if (!q) return true;
      return faq.question.toLowerCase().includes(q) || faq.answer.toLowerCase().includes(q);
    });
  }, [faqs, query, category]);

  return (
    <div className="min-w-0">
      <label className="block">
        <span className="sr-only">Search FAQs</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search questions…"
          className="w-full min-h-11 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
        />
      </label>

      <div
        role="tablist"
        aria-label="FAQ categories"
        className="mt-4 flex flex-wrap gap-2"
      >
        {CATEGORIES.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={category === tab.id}
            onClick={() => setCategory(tab.id)}
            className="filter-chip min-h-11"
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="border-t border-[var(--border-subtle)] py-16 text-center text-sm text-[var(--text-secondary)]">
          No matching questions yet. Try another category or{" "}
          <a href="/contact" className="text-[var(--accent-creative-ink)] underline">
            contact us
          </a>
          .
        </p>
      ) : (
        <div className="mt-6 border-t border-[var(--border-subtle)]">
          <FaqAccordion faqs={filtered} />
        </div>
      )}
    </div>
  );
}