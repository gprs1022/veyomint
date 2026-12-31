import { OptimizedImage } from "@/components/shared/OptimizedImage";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CREATIVE_BRANDED_CHANNELS } from "@/modules/creative/creative-branded-channels.data";
import { ClientLogoStrip } from "@/components/marketing/MarketingTrustSections";
import type { PublishedMarketingTrust } from "@/modules/cms/cms.repo";

export function CreativeBrandedChannels({
  clientLogos,
}: {
  clientLogos: PublishedMarketingTrust["clientLogos"];
}) {
  return (
    <section
      id="channels"
      className="scroll-mt-24 border-b border-[var(--border-subtle)] py-14 sm:py-20"
      aria-labelledby="creative-channels-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2
          id="creative-channels-heading"
          className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl"
        >
          Work we&apos;ve produced on branded YouTube channels
        </h2>
        <p className="mt-4 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">
          Long-form animation shipped on Veyomint-managed creator channels — horror, folklore, and mythological series.
        </p>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2">
          {CREATIVE_BRANDED_CHANNELS.map((ch) => (
            <li key={ch.id}>
              <a
                href={ch.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex gap-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--border-medium)]"
              >
                <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                  <OptimizedImage src={ch.thumb} alt="" imageType="portfolio" fill sizes="128px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[var(--text-primary)]">{ch.name}</p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{ch.focus}</p>
                  <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent-creative-ink)]">
                    Visit channel
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-8">
          <Link href="/portfolio/animation" className="text-sm font-semibold text-[var(--accent-creative-ink)] hover:underline">
            Browse all animation work →
          </Link>
        </p>
      </div>
      {clientLogos.length > 0 ? (
        <ClientLogoStrip logos={clientLogos} stripLabel="Channels & partners" />
      ) : null}
    </section>
  );
}