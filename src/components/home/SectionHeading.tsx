import type { ReactNode } from "react";

/** Mono label, then a two-tone heading: a primary statement and a muted follow-on line. */
export function SectionHeading({
  label,
  title,
  subtitle,
  action,
}: {
  label: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div data-gsap-reveal="" className="flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-3xl">
        <p className="font-[var(--font-jetbrains-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
          {label}
        </p>
        <h2 className="mt-4 text-3xl leading-[1.1] tracking-[-0.025em] text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

/** Round arrow button used at the end of a card; reacts to hover on the parent `.group`. */
export function CardArrow({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-medium)] text-[var(--text-secondary)] transition-colors group-hover:border-[var(--accent-creative)] group-hover:bg-[var(--accent-creative)] group-hover:text-[var(--text-inverse)]"
    >
      {children}
    </span>
  );
}
