import type { AcademyFaqItem } from "@/modules/academy/academy-landing.data";

export function AcademyFaqList({
  items,
  className = "",
}: {
  items: readonly AcademyFaqItem[];
  className?: string;
}) {
  return (
    <div
      className={`divide-y divide-[var(--border-subtle)] rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] ${className}`.trim()}
    >
      {items.map((item) => (
        <details key={item.question} className="group px-4 py-1 sm:px-5">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-3 text-left text-sm font-semibold text-[var(--text-primary)] marker:content-none outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)] [&::-webkit-details-marker]:hidden">
            <span className="min-w-0 flex-1">{item.question}</span>
            <span
              aria-hidden="true"
              className="shrink-0 font-[var(--font-jetbrains-mono)] text-base leading-none text-[var(--text-muted)] transition-transform group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="pb-4 text-sm leading-relaxed text-[var(--text-secondary)]">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}