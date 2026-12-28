import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { IndexRow } from "@/components/layout/IndexRow";

type ServiceRow = {
  id: string;
  slug: string;
  title: string;
  fullDesc: string;
  deliverables: string[];
};

export function TechnologyCatalogCollapse({ services }: { services: ServiceRow[] }) {
  if (services.length === 0) return null;

  return (
    <section className="border-t border-[var(--border-subtle)] py-8 sm:py-10" aria-labelledby="tech-full-catalog">
      <details className="group rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 sm:px-6 marker:content-none [&::-webkit-details-marker]:hidden">
          <span className="min-w-0">
            <span id="tech-full-catalog" className="block text-lg font-semibold text-[var(--text-primary)]">
              Full service catalog
            </span>
            <span className="mt-1 block text-sm text-[var(--text-secondary)]">
              {services.length} published offerings — expand for deliverables per service.
            </span>
          </span>
          <span aria-hidden="true" className="shrink-0 text-[var(--text-muted)] transition-transform group-open:rotate-45">
            +
          </span>
        </summary>
        <div className="border-t border-[var(--border-subtle)] px-4 pb-6 sm:px-6">
          <p className="pt-4 text-sm text-[var(--text-secondary)]">
            <Link href="/services" className="font-semibold text-[var(--accent-creative-ink)] hover:underline">
              Browse all studios on Services hub
            </Link>
          </p>
          <ol className="mt-6">
            {services.map((service, idx) => (
              <IndexRow
                key={service.id}
                index={idx}
                href={`/services/${service.slug}`}
                title={service.title}
                description={service.fullDesc}
                titleAs="h3"
              >
                {service.deliverables.length > 0 && (
                  <ul className="mt-5 grid gap-x-8 gap-y-2 text-sm text-[var(--text-secondary)] md:grid-cols-2">
                    {service.deliverables.map((d) => (
                      <li key={d} className="flex gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--accent-creative)]"
                        />
                        {d}
                      </li>
                    ))}
                  </ul>
                )}
              </IndexRow>
            ))}
          </ol>
          <Link
            href="/contact?studio=technology"
            className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-creative-ink)] hover:underline"
          >
            Not sure which service fits? Start an enquiry
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </details>
    </section>
  );
}