import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TechnologyRoboticBackdrop } from "@/components/services/TechnologyRoboticBackdrop";
import { CreativePageSection } from "@/components/services/CreativePageSection";
import { OptimizedImage } from "@/components/shared/OptimizedImage";
import {
  CREATIVE_FEATURED_PRODUCTIONS,
  CREATIVE_FEATURED_USE_SPRITE,
} from "@/modules/creative/creative-featured.data";
import { CREATIVE_STUDIO_LINKS } from "@/modules/creative/creative-studio.links";
import { CREATIVE_STUDIO_VISUALS } from "@/modules/creative/creative-studio.visuals";

type Project = {
  slug: string;
  title: string;
  headline: string;
};

export function CreativeFeaturedProductions({ projects }: { projects: Project[] }) {
  const bySlug = new Map(projects.map((p) => [p.slug, p]));

  return (
    <TechnologyRoboticBackdrop
      imageSrc={CREATIVE_STUDIO_VISUALS.featuredHorror}
      imagePosition="70% 40%"
      intensity="subtle"
      gradientDirection="to-right"
      className="tech-viewport-bleed scroll-mt-24 border-y border-[var(--border-subtle)] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <CreativePageSection
          id="creative-featured"
          label="Featured work"
          title="Featured productions"
          subtitle="Three styles from Veyomint's animation portfolio. Illustrations shown are concept artwork."
          className="scroll-mt-24 border-t-0 py-0"
        >
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              href="/portfolio/animation"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-creative-ink)]"
            >
              All animation work
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
            <a
              href={CREATIVE_STUDIO_LINKS.leadAnimatorPortfolio.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-creative-ink)]"
            >
              {CREATIVE_STUDIO_LINKS.leadAnimatorPortfolio.brand} portfolio
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
          </div>

          <ul className="mt-10 grid gap-8 md:grid-cols-3">
            {CREATIVE_FEATURED_PRODUCTIONS.map((card) => {
              const project = bySlug.get(card.slug);
              const title = project?.title ?? card.fallbackTitle;
              const line = project?.headline ?? card.fallbackLine;
              const imageSrc = CREATIVE_FEATURED_USE_SPRITE
                ? CREATIVE_STUDIO_VISUALS.featuredSprite
                : card.imageSrc;
              const position = CREATIVE_FEATURED_USE_SPRITE ? card.spritePosition : card.imagePosition ?? "center";

              return (
                <li key={card.slug}>
                  <article className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-surface)_92%,transparent)] backdrop-blur-sm">
                    <div className="relative aspect-video w-full overflow-hidden bg-[var(--bg-canvas)]">
                      <OptimizedImage
                        src={imageSrc}
                        alt=""
                        imageType="portfolio"
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                        style={{ objectPosition: position }}
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="font-[var(--font-jetbrains-mono)] text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
                        {card.genreLabel}
                        {card.promotionalArt ? " · Concept artwork" : null}
                      </p>
                      <h3 className="mt-2 text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                        <Link href={`/portfolio/${card.slug}`} className="after:absolute after:inset-0">
                          {title}
                        </Link>
                      </h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-2">
                        {line}
                      </p>
                      <span className="mt-4 text-sm font-semibold text-[var(--accent-creative-ink)]">View production</span>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </CreativePageSection>
      </div>
    </TechnologyRoboticBackdrop>
  );
}