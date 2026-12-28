import Link from "next/link";
import { ACADEMY_LANDING_FAQ } from "@/modules/academy/academy-landing.data";
import { AcademyFaqList } from "@/components/academy/AcademyFaqList";

export function AcademyLandingFaq() {
  return (
    <section id="faq" className="scroll-mt-24 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-20">
        <div>
          <p className="font-[var(--font-jetbrains-mono)] text-xs tracking-wider text-[var(--accent-creative-ink)] uppercase">
            Before you enrol
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl">
            Find the right course for your next project.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            Review level, software and schedule on each course page, then continue to checkout when you are ready.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="#courses"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[var(--accent-creative)] px-5 text-sm font-semibold text-[var(--text-inverse)] hover:opacity-90"
            >
              Explore Courses
            </Link>
            <Link
              href="/academy/dashboard"
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--border-medium)] px-5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
            >
              My Courses
            </Link>
          </div>
        </div>
        <AcademyFaqList items={ACADEMY_LANDING_FAQ} />
      </div>
    </section>
  );
}