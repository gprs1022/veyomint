import { OptimizedImage } from "@/components/shared/OptimizedImage";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { ACADEMY_ANIMATION_INSTRUCTOR } from "@/modules/academy/academy.instructor";

export function AcademyCourseInstructorCard({ note }: { note?: string }) {
  const instructor = ACADEMY_ANIMATION_INSTRUCTOR;
  return (
    <article className="mt-6 grid gap-6 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:grid-cols-[auto_1fr]">
      <div className="relative mx-auto h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[var(--border-subtle)] sm:mx-0">
        <OptimizedImage src={instructor.avatarSrc} alt="" imageType="team-profile" fill sizes="96px" className="object-cover object-top" />
      </div>
      <div className="min-w-0 text-center sm:text-left">
        <h3 className="text-lg font-semibold text-[var(--text-primary)]">{instructor.name}</h3>
        <p className="mt-1 text-sm text-[var(--accent-creative-ink)]">
          {instructor.role} · manages {instructor.brand}
        </p>
        {note ? <p className="mt-2 text-sm text-[var(--text-secondary)]">{note}</p> : null}
        <div className="mt-4 flex flex-wrap justify-center gap-4 sm:justify-start">
          <a
            href={instructor.linkedInHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-creative-ink)] hover:underline"
          >
            LinkedIn
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <Link href={instructor.portfolioHref} className="text-sm font-semibold text-[var(--accent-creative-ink)] hover:underline">
            Studio portfolio
          </Link>
        </div>
      </div>
    </article>
  );
}