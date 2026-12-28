import type { AcademyFaqItem } from "@/modules/academy/academy-landing.data";

export function AcademyFaqList({ items }: { items: readonly AcademyFaqItem[] }) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <details
          key={item.question}
          className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 open:bg-[var(--bg-surface)]"
        >
          <summary className="cursor-pointer list-none text-sm font-semibold text-[var(--text-primary)] marker:content-none [&::-webkit-details-marker]:hidden">
            {item.question}
          </summary>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}