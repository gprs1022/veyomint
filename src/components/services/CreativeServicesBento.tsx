import { OptimizedImage } from "@/components/shared/OptimizedImage";
import Link from "next/link";
import { ArrowRight, Box, Clapperboard, ExternalLink, Film, Video } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { TechnologyRoboticBackdrop } from "@/components/services/TechnologyRoboticBackdrop";
import { CreativePageSection } from "@/components/services/CreativePageSection";
import { CREATIVE_STUDIO_LINKS } from "@/modules/creative/creative-studio.links";
import { CREATIVE_STUDIO_VISUALS } from "@/modules/creative/creative-studio.visuals";

type Service = {
  slug: string;
  title: string;
  fullDesc: string;
  deliverables: string[];
};

const SLUG_ICON: Record<string, LucideIcon> = {
  "2d-animation": Film,
  "3d-animation": Box,
  "motion-graphics": Clapperboard,
  "video-editing": Video,
};

const BENTO_SLUGS = ["2d-animation", "3d-animation", "motion-graphics", "video-editing"] as const;

const tileSurface =
  "flex min-h-[12.5rem] h-full bg-[color-mix(in_srgb,var(--bg-surface)_92%,transparent)] backdrop-blur-sm";

export function CreativeServicesBento({ services }: { services: Service[] }) {
  const bySlug = (slug: string) => services.find((s) => s.slug === slug);
  const portfolio = CREATIVE_STUDIO_LINKS.leadAnimatorPortfolio;

  return (
    <TechnologyRoboticBackdrop
      imageSrc={CREATIVE_STUDIO_VISUALS.characterSheet}
      imagePosition="92% 30%"
      intensity="subtle"
      className="tech-viewport-bleed scroll-mt-24 border-y border-[var(--border-subtle)] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <CreativePageSection
          id="services"
          label="Animation services"
          title="What we can produce for you"
          subtitle="Commission a complete film or bring us in for one stage of production."
          className="scroll-mt-24 border-t-0 py-0"
        >
          <a
            href={portfolio.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-8 flex flex-col gap-3 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-surface)_94%,transparent)] p-5 backdrop-blur-sm transition-colors hover:border-[color-mix(in_srgb,var(--accent-creative)_35%,var(--border-subtle))] sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-6"
          >
            <div className="min-w-0">
              <p className="font-[var(--font-jetbrains-mono)] text-[10px] tracking-wider text-[var(--accent-creative-ink)] uppercase">
                Lead animator portfolio
              </p>
              <p className="mt-2 text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                {portfolio.name} · {portfolio.brand}
              </p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{portfolio.summary}</p>
              <p className="mt-2 text-xs text-[var(--text-muted)]">
                {portfolio.channels.join(" · ")} · {portfolio.role}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[var(--accent-creative-ink)]">
              View showreel site
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </span>
          </a>

          <ul className="mt-6 grid min-w-0 grid-cols-1 gap-px overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--border-subtle)] sm:grid-cols-2">
            {BENTO_SLUGS.map((slug) => {
              const service = bySlug(slug);
              if (!service) return null;
              const emphasis = slug === "2d-animation";
              return (
                <li key={slug} className={tileSurface}>
                  <ServiceTile service={service} large={emphasis} icon={SLUG_ICON[slug] ?? Film} />
                </li>
              );
            })}
          </ul>

          <div className="mt-6 overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--border-subtle)]">
            <LeadAnimatorRiggingTile />
          </div>
        </CreativePageSection>
      </div>
    </TechnologyRoboticBackdrop>
  );
}

function ServiceTile({
  service,
  large,
  icon: Icon,
}: {
  service: Service;
  large?: boolean;
  icon: LucideIcon;
}) {
  return (
    <Link
      href={`/services/${service.slug}`}
      className="group flex h-full w-full min-h-[12.5rem] flex-col p-5 transition-colors hover:bg-[color-mix(in_srgb,var(--bg-canvas)_40%,transparent)] sm:min-h-[13.5rem] sm:p-6 lg:p-7"
    >
      <Icon className="h-6 w-6 text-[var(--accent-creative-ink)]" strokeWidth={1.6} aria-hidden="true" />
      {large ? (
        <p className="mt-4 font-[var(--font-jetbrains-mono)] text-[10px] tracking-wider text-[var(--accent-creative-ink)] uppercase">
          End-to-end production
        </p>
      ) : null}
      <h3
        className={`mt-3 font-semibold tracking-[-0.02em] text-[var(--text-primary)] ${large ? "text-xl sm:text-2xl" : "text-lg"}`}
      >
        {service.title}
      </h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">{service.fullDesc}</p>
      {service.deliverables.length > 0 ? (
        <ul className="mt-4 space-y-1 text-xs text-[var(--text-muted)]">
          {service.deliverables.slice(0, 2).map((d) => (
            <li key={d}>· {d}</li>
          ))}
        </ul>
      ) : null}
      <span className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-semibold text-[var(--accent-creative-ink)]">
        View scope
        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </Link>
  );
}

function LeadAnimatorRiggingTile() {
  const portfolio = CREATIVE_STUDIO_LINKS.leadAnimatorPortfolio;
  return (
    <Link
      href={portfolio.href}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative flex min-h-[12rem] flex-col overflow-hidden bg-[color-mix(in_srgb,var(--bg-surface)_92%,transparent)] p-6 backdrop-blur-sm transition-colors hover:bg-[color-mix(in_srgb,var(--bg-canvas)_40%,transparent)] sm:flex-row sm:items-stretch sm:p-8"
    >
      <div className="pointer-events-none absolute inset-0 opacity-[0.18] sm:opacity-20">
        <OptimizedImage
          src={CREATIVE_STUDIO_VISUALS.characterSheet}
          alt=""
          imageType="portfolio"
          fill
          sizes="(max-width: 640px) 100vw, 50vw"
          className="object-cover object-right"
        />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--bg-canvas)] via-[color-mix(in_srgb,var(--bg-canvas)_88%,transparent)] to-transparent" />
      <div className="relative flex min-w-0 flex-1 flex-col sm:max-w-xl">
        <h3 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-xl">
          Character design, rigging &amp; pose libraries
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">
          Multi-pose sheets, cutout rigs, and Hindi lip-sync pipelines — explore the character roster and production
          breakdowns on {portfolio.name}&apos;s portfolio.
        </p>
        <span className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-semibold text-[var(--accent-creative-ink)]">
          Character showcase on portfolio
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}