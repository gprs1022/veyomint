import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { StudioType } from "@prisma/client";
import { getPublishedServiceBySlug } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildServiceJsonLd } from "@/lib/seo/schema";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getPublishedServiceBySlug(slug);
  if (!service) return { title: "Service Not Found" };
  return buildPageMetadata({
    title: service.seoTitle ?? service.title,
    description: service.metaDescription ?? service.shortDesc,
    path: `/services/${service.slug}`,
    canonicalUrl: service.canonicalUrl,
    ogImageUrl: service.ogImageUrl,
    noIndex: service.noIndex,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await getPublishedServiceBySlug(slug);
  if (!service) notFound();

  const studioParam = service.studio === StudioType.CREATIVE ? "creative" : "technology";
  const studioLabel =
    service.studio === StudioType.CREATIVE ? "Creator Studio" : "Technology Studio";
  const inquiryType = service.studio === StudioType.CREATIVE ? "animation" : "web";

  return (
    <main className="mx-auto max-w-7xl px-4 pt-8 pb-24 sm:px-6 lg:px-8">
      <JsonLd
        data={buildServiceJsonLd({
          title: service.title,
          description: service.shortDesc,
          path: `/services/${service.slug}`,
          serviceType: studioLabel,
        })}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Services", href: "/services" },
          { label: studioLabel, href: `/services/${studioParam}` },
          { label: service.title },
        ]}
        className="mb-4"
      />
      <Link
        href={`/services/${studioParam}`}
        className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-tech-ink)] hover:text-[var(--accent-tech-ink)]"
      >
        ← {studioLabel}
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <h1 className="text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl">{service.title}</h1>
          <p className="mt-4 text-base text-[var(--text-secondary)]">{service.fullDesc}</p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h2 className="text-sm font-semibold text-[var(--accent-tech-ink)]">Who this is for</h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">{service.targetAudience}</p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h2 className="text-sm font-semibold text-[var(--accent-tech-ink)]">Problem solved</h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">{service.typicalProblem}</p>
            </div>
          </div>

          <section className="mt-8">
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">Concrete Deliverables</h2>
            <ul className="mt-4 space-y-2.5">
              {service.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-creative-ink)]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">Tools &amp; Stack</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {service.toolsAndTech.map((tool) => (
                <span
                  key={tool}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)]"
                >
                  {tool}
                </span>
              ))}
            </div>
          </section>
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">Start this engagement</h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Share your requirements and we will reply with scope, timeline, and next steps.
            </p>
            <Link
              href={`/contact?studio=${studioParam}&service=${encodeURIComponent(service.slug)}&inquiryType=${inquiryType}`}
              className="mt-6 flex h-11 w-full items-center justify-center rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
            >
              Start a Project
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
