import Link from "next/link";
import { ACADEMY_HOW_IT_WORKS } from "@/modules/academy/academy-landing.data";
import { TechnologyPageSection } from "@/components/services/TechnologyPageSection";

export function AcademyHowItWorks() {
  return (
    <TechnologyPageSection id="learning" title="How learning works">
      <ol className="mt-10 grid gap-4 md:grid-cols-3">
        {ACADEMY_HOW_IT_WORKS.map((step, index) => (
          <li
            key={step.title}
            className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
          >
            <p className="font-[var(--font-jetbrains-mono)] text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
              Step {index + 1}
            </p>
            <h3 className="mt-3 text-lg font-semibold text-[var(--text-primary)]">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{step.body}</p>
            <Link
              href={step.href}
              className="mt-4 inline-block text-sm font-semibold text-[var(--accent-creative-ink)] hover:underline"
            >
              Details →
            </Link>
          </li>
        ))}
      </ol>
    </TechnologyPageSection>
  );
}