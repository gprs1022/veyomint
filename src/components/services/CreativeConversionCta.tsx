import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RollingText } from "@/components/motion/RollingText";
import { TechnologyRoboticBackdrop } from "@/components/services/TechnologyRoboticBackdrop";
import { CREATIVE_STUDIO_VISUALS } from "@/modules/creative/creative-studio.visuals";

export function CreativeConversionCta() {
  return (
    <TechnologyRoboticBackdrop
      imageSrc={CREATIVE_STUDIO_VISUALS.featuredSprite}
      imagePosition="50% center"
      intensity="subtle"
      gradientDirection="to-top"
      className="tech-viewport-bleed border-y border-[var(--border-subtle)] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <section aria-labelledby="creative-mid-cta">
          <div className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-surface)_88%,transparent)] px-6 py-8 backdrop-blur-md sm:px-10 sm:py-10">
            <h2 id="creative-mid-cta" className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              Ready to scope your next episode?
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Share your runtime, genre, and timeline — we&apos;ll reply with a written scope and package fit.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="#contact"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-[var(--accent-creative)] px-6 text-sm font-semibold text-[var(--text-inverse)]"
              >
                <RollingText>Request an animation quote</RollingText>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="#pricing"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-[var(--border-medium)] bg-[color-mix(in_srgb,var(--bg-canvas)_55%,transparent)] px-6 text-sm font-semibold text-[var(--text-primary)] backdrop-blur-sm"
              >
                View YouTube packages
              </Link>
            </div>
          </div>
        </section>
      </div>
    </TechnologyRoboticBackdrop>
  );
}