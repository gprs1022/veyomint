import { CREATIVE_STUDIO_FAQS } from "@/modules/creative/creative-pricing.data";

export function CreativeFaqs() {
  return (
    <section
      id="faq"
      className="scroll-mt-24 border-b border-[var(--border-subtle)] py-14 sm:py-20"
      aria-labelledby="creative-faq-heading"
    >
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-4">
          <h2 id="creative-faq-heading" className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            Before we start
          </h2>
          <p className="mt-4 text-sm text-[var(--text-secondary)]">
            Common questions about delivery, ownership, and platform policies.
          </p>
        </div>
        <div className="lg:col-span-8">
          <div className="divide-y divide-[var(--border-subtle)] rounded-[var(--radius-lg)] border border-[var(--border-subtle)]">
            {CREATIVE_STUDIO_FAQS.map((item) => (
              <details key={item.q} className="group px-4 py-1 sm:px-5">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-3 text-sm font-semibold text-[var(--text-primary)] marker:content-none [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span aria-hidden="true" className="shrink-0 text-[var(--text-muted)] group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="pb-4 text-sm leading-relaxed text-[var(--text-secondary)]">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}