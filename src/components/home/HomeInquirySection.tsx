"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ContactForm } from "@/components/cms/ContactForm";
import { CreativeAnimationEnquiryForm } from "@/components/cms/CreativeAnimationEnquiryForm";
import { SectionHeading } from "@/components/home/SectionHeading";
import { ClientTestimonialHighlight } from "@/components/marketing/ClientTestimonialHighlight";
import type { PublishedMarketingTrust } from "@/modules/cms/cms.repo";

type StudioTab = "software" | "creative";

const TABS: { id: StudioTab; label: string }[] = [
  { id: "software", label: "Software" },
  { id: "creative", label: "Creative studio" },
];

const COPY: Record<
  StudioTab,
  { title: string; subtitle: string; fullContactHref: string }
> = {
  software: {
    title: "Have a product or story to build?",
    subtitle: "Tell us what you're building for Technology Studio — apps, platforms, or AI workflows.",
    fullContactHref: "/contact?studio=technology",
  },
  creative: {
    title: "Have a story to animate?",
    subtitle: "Animation, writing, or production — three quick steps for Creator Studio.",
    fullContactHref: "/contact?studio=creative",
  },
};

type Props = {
  technologyTestimonials: PublishedMarketingTrust["testimonials"];
  creativeTestimonials: PublishedMarketingTrust["testimonials"];
};

export function HomeInquirySection({
  technologyTestimonials,
  creativeTestimonials,
}: Props) {
  const [tab, setTab] = useState<StudioTab>("software");
  const [creativeStepHint, setCreativeStepHint] = useState("Step 1 of 3 — What do you need?");

  const copy = COPY[tab];
  const studioTestimonials = tab === "software" ? technologyTestimonials : creativeTestimonials;

  const onCreativeStep = useCallback((step: 1 | 2 | 3) => {
    setCreativeStepHint(
      step === 1
        ? "Step 1 of 3 — What do you need?"
        : step === 2
          ? "Step 2 of 3 — Requirements and budget"
          : "Step 3 of 3 — Contact and review",
    );
  }, []);

  return (
    <section id="inquiry" className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <SectionHeading label="Contact" title={copy.title} subtitle={copy.subtitle} />
            <p className="mt-6 text-sm leading-relaxed text-[var(--text-secondary)]">
              We reply within 24–48 business hours. Studio phone numbers and social profiles are listed in the site
              footer.
            </p>
            <ClientTestimonialHighlight testimonials={studioTestimonials} heading="Client testimonial" />
          </div>
        </div>

        <div className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] p-6 sm:p-8 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Studio inquiry type"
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
              href={copy.fullContactHref}
              className="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              Full contact page
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8" role="tabpanel">
            {tab === "software" ? (
              <ContactForm
                key="software"
                defaultInquiryType="web"
                lockInquiryType={false}
                submitLabel="Send software inquiry"
                metadata={{ studio: "technology", sourcePath: "/#inquiry" }}
              />
            ) : (
              <div key="creative">
                <p className="mb-6 text-sm leading-relaxed text-[var(--text-secondary)]">{creativeStepHint}</p>
                <CreativeAnimationEnquiryForm
                  sourcePath="/#inquiry"
                  layout="embedded"
                  onStepChange={onCreativeStep}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}