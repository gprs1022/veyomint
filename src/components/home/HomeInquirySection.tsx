"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail, MessageSquare } from "lucide-react";
import { ContactForm } from "@/components/cms/ContactForm";
import { CreativeAnimationEnquiryForm } from "@/components/cms/CreativeAnimationEnquiryForm";
import { CardArrow, SectionHeading } from "@/components/home/SectionHeading";
import { SocialIconRow } from "@/components/layout/SocialLinks";
import type { PublishedMarketingTrust } from "@/modules/cms/cms.repo";

type StudioTab = "software" | "creative";

const TABS: { id: StudioTab; label: string }[] = [
  { id: "software", label: "Software" },
  { id: "creative", label: "Creative studio" },
];

const CREATIVE_WHATSAPP_HREF = "https://wa.me/918815828455";
const CREATIVE_WHATSAPP_DISPLAY = "+91 88158 28455";

const COPY: Record<
  StudioTab,
  { title: string; subtitle: string; whatsappLabel: string; fullContactHref: string }
> = {
  software: {
    title: "Have a product or story to build?",
    subtitle: "Tell us what you're building for Technology Studio — apps, platforms, or AI workflows.",
    whatsappLabel: "WhatsApp · Technology Studio",
    fullContactHref: "/contact?studio=technology",
  },
  creative: {
    title: "Have a story to animate?",
    subtitle: "Animation, writing, or production — three quick steps for Creator Studio.",
    whatsappLabel: "WhatsApp · Creator Studio",
    fullContactHref: "/contact?studio=creative",
  },
};

type Props = {
  businessEmail: string;
  techWhatsappDisplay: string;
  techWhatsappInternational: string;
  technologyTestimonials: PublishedMarketingTrust["testimonials"];
  creativeTestimonials: PublishedMarketingTrust["testimonials"];
};

function StudioTestimonialQuote({
  testimonials,
}: {
  testimonials: PublishedMarketingTrust["testimonials"];
}) {
  const item = testimonials[0];
  if (!item) return null;

  const attribution = [item.role, item.company].filter(Boolean).join(" · ");

  return (
    <figure className="mt-8 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <blockquote className="text-sm leading-relaxed text-[var(--text-secondary)]">
        <p>&ldquo;{item.quote}&rdquo;</p>
      </blockquote>
      <figcaption className="mt-3 text-xs text-[var(--text-muted)]">
        <span className="font-semibold text-[var(--text-primary)]">{item.clientName}</span>
        {attribution ? ` — ${attribution}` : null}
      </figcaption>
    </figure>
  );
}

export function HomeInquirySection({
  businessEmail,
  techWhatsappDisplay,
  techWhatsappInternational,
  technologyTestimonials,
  creativeTestimonials,
}: Props) {
  const [tab, setTab] = useState<StudioTab>("software");
  const [creativeStepHint, setCreativeStepHint] = useState("Step 1 of 3 — What do you need?");

  const copy = COPY[tab];
  const whatsappHref =
    tab === "software" ? `https://wa.me/${techWhatsappInternational}` : CREATIVE_WHATSAPP_HREF;
  const whatsappDisplay = tab === "software" ? techWhatsappDisplay : CREATIVE_WHATSAPP_DISPLAY;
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

            <ul className="mt-10 border-t border-[var(--border-subtle)]" aria-live="polite">
              <li>
                <a
                  href={`mailto:${businessEmail}`}
                  className="group flex items-center gap-4 border-b border-[var(--border-subtle)] py-5"
                >
                  <Mail
                    className="h-5 w-5 text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent-creative-ink)]"
                    aria-hidden="true"
                  />
                  <span className="flex-1">
                    <span className="block text-xs text-[var(--text-muted)]">Email</span>
                    <span className="block text-lg text-[var(--text-primary)]">{businessEmail}</span>
                  </span>
                  <CardArrow>
                    <ArrowUpRight className="h-4 w-4" />
                  </CardArrow>
                </a>
              </li>
              <li>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 border-b border-[var(--border-subtle)] py-5"
                >
                  <MessageSquare
                    className="h-5 w-5 text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent-creative-ink)]"
                    aria-hidden="true"
                  />
                  <span className="flex-1">
                    <span className="block text-xs text-[var(--text-muted)]">{copy.whatsappLabel}</span>
                    <span className="block text-lg text-[var(--text-primary)]">{whatsappDisplay}</span>
                  </span>
                  <CardArrow>
                    <ArrowUpRight className="h-4 w-4" />
                  </CardArrow>
                </a>
              </li>
            </ul>

            <SocialIconRow variant="pill" className="mt-6" />
            <StudioTestimonialQuote testimonials={studioTestimonials} />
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