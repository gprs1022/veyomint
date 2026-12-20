"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ContactForm } from "@/components/cms/ContactForm";

type StudioTab = "software" | "creative";

export function HomeStudioInquiryPanel() {
  const [tab, setTab] = useState<StudioTab>("software");

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <span className="text-xs font-bold tracking-widest text-[var(--accent-creative-ink)] uppercase">
          Start a conversation
        </span>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Software build or creative studio project?
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          Pick the path that matches your need. Engineering inquiries go to our Technology Studio; animation,
          motion, and storytelling briefs go to our Creator Studio team.
        </p>
        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Inquiry type">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "software"}
            onClick={() => setTab("software")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              tab === "software"
                ? "bg-[var(--accent-tech)] text-[var(--text-inverse)]"
                : "border border-[var(--border-medium)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
            }`}
          >
            Software development
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "creative"}
            onClick={() => setTab("creative")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              tab === "creative"
                ? "bg-[var(--accent-creative)] text-[var(--text-inverse)]"
                : "border border-[var(--border-medium)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
            }`}
          >
            Creative studio
          </button>
        </div>
        <Link
          href={tab === "creative" ? "/contact?studio=creative" : "/contact?studio=technology"}
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-tech-ink)] hover:underline"
        >
          Full form on contact page
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 lg:col-span-7">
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