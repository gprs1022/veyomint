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
    <section
      className="w-full min-w-0 border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]/40"
      aria-labelledby="tech-full-catalog"
    >
      <details className="group w-full min-w-0">
        <summary className="flex w-full min-w-0 cursor-pointer list-none items-center justify-between gap-6 border-b border-transparent px-4 py-5 marker:content-none group-open:border-[var(--border-subtle)] sm:px-6 lg:px-8 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0">
            <span id="tech-full-catalog" className="block text-lg font-semibold text-[var(--text-primary)]">
              Full service catalog
            </span>
            <span className="mt-1 block text-sm text-[var(--text-secondary)]">
              {services.length} published offerings — expand for deliverables per service.
            </span>
          </span>
          <span
            aria-hidden="true"
            className="shrink-0 text-xl leading-none text-[var(--text-muted)] transition-transform group-open:rotate-45"
          >
            +
          </span>
        </summary>
        <div className="w-full min-w-0 border-t border-[var(--border-subtle)] px-4 pb-10 pt-2 sm:px-6 lg:px-8">
          <p className="pt-4 text-sm text-[var(--text-secondary)]">
            <Link href="/services" className="font-semibold text-[var(--accent-creative-ink)] hover:underline">
              Browse all studios on Services hub
            </Link>
          </p>
          <ol className="mt-6 w-full min-w-0">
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
                  <ul className="mt-5 grid gap-x-8 gap-y-2 text-sm text-[var(--text-secondary)] md:grid-cols-2 lg:grid-cols-3">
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