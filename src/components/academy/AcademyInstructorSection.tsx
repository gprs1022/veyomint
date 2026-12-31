import { OptimizedImage } from "@/components/shared/OptimizedImage";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { TechnologyPageSection } from "@/components/services/TechnologyPageSection";
import { ACADEMY_ANIMATION_INSTRUCTOR } from "@/modules/academy/academy.instructor";

export function AcademyInstructorSection() {
  const instructor = ACADEMY_ANIMATION_INSTRUCTOR;
  return (
    <TechnologyPageSection id="instructor" label="Your instructor" title="Meet Sandeep Singh">
      <article className="mt-8 grid gap-8 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:grid-cols-[auto_1fr] sm:p-8">
        <div className="relative mx-auto h-32 w-32 shrink-0 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] sm:mx-0">
          <OptimizedImage
            src={instructor.avatarSrc}
            alt=""
            imageType="team-profile"
            fill
            sizes="128px"
            className="object-cover object-top"
          />
        </div>
        <div className="min-w-0 text-center sm:text-left">
          <h3 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {instructor.name}
          </h3>
          <p className="mt-1 text-sm text-[var(--accent-creative-ink)]">
            {instructor.role} · manages {instructor.brand}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">{instructor.summary}</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 sm:justify-start">
            <a
              href={instructor.linkedInHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-creative-ink)] hover:underline"
            >
              LinkedIn profile
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <Link href={instructor.portfolioHref} className="text-sm font-semibold text-[var(--accent-creative-ink)] hover:underline">
              Veyomint portfolio →
            </Link>
            <a
              href={instructor.creativePortfolioHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-creative-ink)] hover:underline"
            >
              ToonAcharya showreel site
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </article>
    </TechnologyPageSection>
  );
}