import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, MapPin } from "lucide-react";
import { formatLocationEyebrow } from "@/lib/location-eyebrow";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqPageJsonLd, buildServiceJsonLd } from "@/lib/seo/schema";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { MarkdownContent } from "@/components/cms/MarkdownContent";
import { getPublishedServices } from "@/modules/cms/cms.repo";
import { getPublishedLocationBySlug } from "@/modules/seo/seo.repo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const loc = await getPublishedLocationBySlug(slug);
  if (!loc) return { title: "Location Not Found" };
  return buildPageMetadata({
    title: loc.seoTitle,
    description: loc.metaDescription,
    path: `/locations/${loc.slug}`,
    canonicalUrl: loc.canonicalUrl,
    ogImageUrl: loc.ogImageUrl,
    noIndex: loc.noIndex,
  });
}

export default async function LocationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [loc, allServices] = await Promise.all([
    getPublishedLocationBySlug(slug),
    getPublishedServices(),
  ]);

  if (!loc) notFound();

  const highlightedServices =
    loc.serviceSlugs.length > 0
      ? allServices.filter((s) => loc.serviceSlugs.includes(s.slug))
      : allServices.slice(0, 6);

  const faqSchema = buildFaqPageJsonLd(loc.faqs);

  return (
    <main className="mx-auto max-w-6xl px-4 pt-8 pb-24 sm:px-6 lg:px-8">
      <JsonLd
        data={[
          buildServiceJsonLd({
            title: `${loc.h1} — Veyomint`,
            description: loc.heroSummary,
            path: `/locations/${loc.slug}`,
            serviceType: `Technology & Creative Services in ${loc.city}`,
          }),
          ...(faqSchema ? [faqSchema] : []),
        ]}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Locations", href: "/locations" },
          { label: loc.city },
        ]}
        className="mb-6"
      />

      <div className="max-w-3xl">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-tech-ink)]">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          {formatLocationEyebrow(loc.city, loc.region)}
        </p>
        <h1 className="mt-2 text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl">{loc.h1}</h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
          {loc.heroSummary}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/contact?region=${encodeURIComponent(loc.city)}`}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-5 py-2.5 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
          >
            Start a Project in {loc.city}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
          >
            View Portfolio
          </Link>
        </div>
      </div>

      <article className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <MarkdownContent markdown={loc.bodyMarkdown} />
      </article>

      {highlightedServices.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">Core Services Available for {loc.city} Teams</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {highlightedServices.map((service) => (
              <Link
                key={service.id}
                href={`/services/${service.slug}`}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition hover:border-[var(--border-tech)]"
              >
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  {service.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {service.shortDesc}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {loc.faqs.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">{loc.city} Project &amp; Engagement FAQs</h2>
          <div className="mt-6 space-y-4">
            {loc.faqs.map((faq, idx) => (
              <div
                key={`${faq.question}-${idx}`}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
              >
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  {faq.question}
                </h3>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
