import type { ReactNode } from "react";

/** Shared Animation Studio section shell — mirrors TechnologyPageSection. */
export function CreativePageSection({
  id,
  label,
  title,
  subtitle,
  children,
  variant = "default",
  className = "",
}: {
  id: string;
  label?: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
  variant?: "default" | "panel";
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`border-t border-[var(--border-subtle)] py-14 sm:py-20 ${className}`}
    >
      {variant === "panel" ? (
        <div className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10">
          <SectionIntro id={id} label={label} title={title} subtitle={subtitle} />
          {children}
        </div>
      ) : (
        <>
          <SectionIntro id={id} label={label} title={title} subtitle={subtitle} />
          {children}
        </>
      )}
    </section>
  );
}

function SectionIntro({
  id,
  label,
  title,
  subtitle,
}: {
  id: string;
  label?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <header className="max-w-3xl">
      {label ? (
        <p className="font-[var(--font-jetbrains-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
          {label}
        </p>
      ) : null}
      <h2
        id={`${id}-heading`}
        className={`text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl lg:text-4xl ${
          label ? "mt-4" : ""
        }`}
      >
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">{subtitle}</p>
      ) : null}
    </header>
  );
}