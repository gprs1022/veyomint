"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ContactForm } from "@/components/cms/ContactForm";

type StudioTab = "software" | "creative";

const TABS: { id: StudioTab; label: string }[] = [
  { id: "software", label: "Software" },
  { id: "creative", label: "Creative studio" },
];

/** Studio switch (segmented control) over the inquiry form; routes the lead to the right team. */
export function HomeStudioInquiryPanel() {
  const [tab, setTab] = useState<StudioTab>("software");

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Inquiry type"
          className="relative grid grid-cols-2 rounded-full border border-[var(--border-subtle)] p-1"
        >
          <span
            aria-hidden="true"
            className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-[var(--accent-creative)] transition-transform duration-300 ease-out ${
              tab === "creative" ? "translate-x-full" : ""
            }`}
          />
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`relative z-10 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                tab === t.id
                  ? "text-[var(--text-inverse)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <Link
          href={tab === "creative" ? "/contact?studio=creative" : "/contact?studio=technology"}
          className="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          Full contact page
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-8">
        {tab === "software" ? (
          <ContactForm
            key="software"
            defaultInquiryType="web"
            lockInquiryType={false}
            submitLabel="Send software inquiry"
            metadata={{ studio: "technology", sourcePath: "/#inquiry" }}
          />
        ) : (
          <ContactForm
            key="creative"
            defaultInquiryType="animation"
            lockInquiryType
            submitLabel="Send creative studio inquiry"
            metadata={{ studio: "creative", sourcePath: "/#inquiry" }}
          />
        )}
      </div>
    </div>
  );
}
