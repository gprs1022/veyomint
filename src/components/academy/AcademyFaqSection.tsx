import { AcademyFaqList } from "@/components/academy/AcademyFaqList";
import { ACADEMY_LANDING_FAQ } from "@/modules/academy/academy-landing.data";

export function AcademyFaqSection() {
  return (
    <section
      id="faq"
      aria-labelledby="academy-faq-heading"
      className="scroll-mt-24 border-t border-[var(--border-subtle)] py-14 sm:py-20"
    >
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
        <div className="lg:col-span-4">
          <p className="font-[var(--font-jetbrains-mono)] text-xs tracking-wider text-[var(--accent-creative-ink)] uppercase">
            Academy FAQ
          </p>
          <h2
            id="academy-faq-heading"
            className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl"
          >
            Common questions before you enrol
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Level, software, and schedules are on each course page. Need help picking a batch? Use the enquiry form below.
          </p>
        </div>
        <div className="min-w-0 lg:col-span-8">
          <AcademyFaqList items={ACADEMY_LANDING_FAQ} />
        </div>
      </div>
    </section>
  );
}