import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TechnologyRoboticBackdrop } from "@/components/services/TechnologyRoboticBackdrop";
import { CreativePageSection } from "@/components/services/CreativePageSection";
import { CREATIVE_STUDIO_VISUALS } from "@/modules/creative/creative-studio.visuals";
import {
  CREATIVE_ADDON_RATES,
  CREATIVE_ALACARTE_SECTION,
  PACKAGE_COMPARISON_SECTIONS,
  PRICING_POLICY_NOTES,
  YOUTUBE_PACKAGE_FAQS,
  YOUTUBE_PACKAGES,
  contactHrefForPackage,
  type YoutubePackageId,
} from "@/modules/creative/creative-pricing.data";

export function CreativeStudioPricing() {
  return (
    <TechnologyRoboticBackdrop
      imageSrc={CREATIVE_STUDIO_VISUALS.heroCampfire}
      imagePosition="55% 42%"
      intensity="subtle"
      gradientDirection="to-right"
      className="tech-viewport-bleed scroll-mt-24 border-y border-[var(--border-subtle)] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <CreativePageSection
          id="pricing"
          label="YouTube creator packages"
          title="Find the right production plan"
          subtitle="Indicative package pricing. We confirm scope, milestones, and payment on a call before production starts."
          className="scroll-mt-24 border-t-0 py-0"
        >
        <div className="creative-pricing-glow relative mt-12 rounded-[var(--radius-xl)] p-1 sm:p-2">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {YOUTUBE_PACKAGES.map((pkg) => (
              <li key={pkg.id}>
                <article
                  className={`creative-frost-card flex h-full flex-col rounded-[var(--radius-lg)] border p-5 ${
                    pkg.recommended
                      ? "border-[var(--accent-creative)] shadow-[0_0_0_1px_var(--accent-creative)]"
                      : "border-[var(--border-subtle)]"
                  }`}
                >
                  {pkg.recommended ? (
                    <span className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-creative-ink)]">
                      Recommended
                    </span>
                  ) : null}
                  <h3 className="text-lg font-semibold text-[var(--text-primary)]">{pkg.name}</h3>
                  <p className="mt-1 text-xs font-medium text-[var(--text-muted)]">{pkg.planLabel}</p>
                  <p className="mt-4 font-[var(--font-jetbrains-mono)] text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                    {pkg.priceLabel}
                    <span className="text-sm font-normal text-[var(--text-muted)]"> {pkg.billingUnit}</span>
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">Starts from — final quote on invoice</p>
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">{pkg.tagline}</p>
                  <ul className="mt-4 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {pkg.highlights.map((h) => (
                      <li key={h} className="flex gap-2">
                        <span className="text-[var(--accent-creative-ink)]" aria-hidden="true">
                          ·
                        </span>
                        {h}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={contactHrefForPackage(pkg.contactService)}
                    className={`mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold ${
                      pkg.recommended
                        ? "bg-[var(--accent-creative)] text-[var(--text-inverse)]"
                        : "border border-[var(--border-medium)] text-[var(--text-primary)] hover:border-[var(--text-primary)]"
                    }`}
                  >
                    {pkg.ctaLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        </div>

        <details className="group mt-10 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 sm:px-6">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-3 text-sm font-semibold text-[var(--text-primary)] marker:content-none [&::-webkit-details-marker]:hidden">
            Compare all packages
            <span aria-hidden="true" className="text-[var(--text-muted)] transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <div className="space-y-8 pb-4">
            {PACKAGE_COMPARISON_SECTIONS.map((section) => (
              <div key={section.title}>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {section.title}
                </h3>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                    <caption className="sr-only">{section.title} comparison</caption>
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)]">
                        <th scope="col" className="px-3 py-2 font-medium text-[var(--text-muted)]">
                          Feature
                        </th>
                        {YOUTUBE_PACKAGES.map((p) => (
                          <th key={p.id} scope="col" className="px-3 py-2 font-semibold text-[var(--text-primary)]">
                            {p.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {section.rows.map((row) => (
                        <tr key={row.label} className="border-b border-[var(--border-subtle)] last:border-0">
                          <th scope="row" className="px-3 py-2 font-medium text-[var(--text-primary)]">
                            {row.label}
                          </th>
                          {YOUTUBE_PACKAGES.map((p) => (
                            <td key={p.id} className="px-3 py-2 text-[var(--text-secondary)]">
                              {row.values[p.id as YoutubePackageId]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </details>

        <aside className="mt-8 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">Policy notes</h3>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-[var(--text-secondary)]">
            {PRICING_POLICY_NOTES.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </aside>

        <div className="mt-10">
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">Package FAQs</h3>
          <div className="mt-4 divide-y divide-[var(--border-subtle)] rounded-[var(--radius-lg)] border border-[var(--border-subtle)]">
            {YOUTUBE_PACKAGE_FAQS.map((item) => (
              <details key={item.q} className="group px-4 py-1 sm:px-5">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-3 text-sm font-semibold text-[var(--text-primary)] marker:content-none [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span aria-hidden="true" className="shrink-0 text-[var(--text-muted)] group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="pb-4 text-sm leading-relaxed text-[var(--text-secondary)]">{item.a}</p>
              </details>
            ))}
          </div>
        </div>

        <details className="group mt-10 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-surface)_88%,transparent)] px-4 py-2 backdrop-blur-sm sm:px-6">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-4 marker:content-none [&::-webkit-details-marker]:hidden">
            <span className="min-w-0 text-left">
              <p className="font-[var(--font-jetbrains-mono)] text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                {CREATIVE_ALACARTE_SECTION.eyebrow}
              </p>
              <span className="mt-2 block text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                {CREATIVE_ALACARTE_SECTION.title}
              </span>
              <span className="mt-1 block text-sm font-normal leading-relaxed text-[var(--text-secondary)]">
                {CREATIVE_ALACARTE_SECTION.description}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="shrink-0 pt-1 text-xl leading-none text-[var(--text-muted)] transition-transform group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <ul className="grid gap-4 pb-4 sm:grid-cols-2 lg:grid-cols-3">
            {CREATIVE_ADDON_RATES.map((tier) => (
              <li
                key={tier.name}
                className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
              >
                <p className="font-semibold text-[var(--text-primary)]">{tier.name}</p>
                <p className="mt-2 font-[var(--font-jetbrains-mono)] text-sm font-bold text-[var(--accent-creative-ink)]">
                  {tier.price}
                </p>
                <p className="mt-2 text-xs text-[var(--text-secondary)]">{tier.note}</p>
              </li>
            ))}
          </ul>
          <Link
            href="/contact?studio=creative&service=2d-animation"
            className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-creative-ink)] hover:underline"
          >
            Request custom quote
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </details>
        </CreativePageSection>
      </div>
    </TechnologyRoboticBackdrop>
  );
}