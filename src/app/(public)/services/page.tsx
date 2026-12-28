import type { Metadata } from "next";
import Link from "next/link";
import { StudioType } from "@prisma/client";
import { getPublishedServices } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { ArrowRight } from "lucide-react";
import { IndexRow, TagList } from "@/components/layout/IndexRow";
import {
  ServicesHubGlobalStrip,
  ServicesHubHero,
  ServicesHubPillars,
  ServicesHubProcess,
} from "@/components/services/ServicesHubSections";

export const metadata: Metadata = buildPageMetadata({
  title: "Studios & Services",
  description:
    "Explore Veyomint Technology Studio (mobile apps, Next.js, AI automation, custom software) and Creator Studio (2D/3D animation, motion graphics, video editing).",
  path: "/services",
});

export default async function ServicesHubPage() {
  const services = await getPublishedServices();
  const studios = [
    {
      key: "technology",
      label: "01 — Technology Studio",
      title: "Software built to last.",
      lead: "Mobile apps, web platforms, internal tools and practical AI.",
      href: "/services/technology",
      items: services.filter((s) => s.studio === StudioType.TECHNOLOGY),
    },
    {
      key: "creative",
      label: "02 — Creator Studio",
      title: "Stories that move.",
      lead: "2D and 3D animation, motion graphics and channel-ready video.",
      href: "/services/creative",
      items: services.filter((s) => s.studio === StudioType.CREATIVE),
    },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <ServicesHubHero />
      <ServicesHubPillars />
      <ServicesHubProcess />

      <div id="services-catalog" className="scroll-mt-24 space-y-24 border-t border-[var(--border-subtle)] pt-16">
        {studios.map((studio) => (
          <section
            key={studio.key}
            aria-labelledby={`studio-${studio.key}`}
            className="grid gap-10 lg:grid-cols-12"
          >
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <p className="font-[var(--font-jetbrains-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
                  {studio.label}
                </p>
                <h2
                  id={`studio-${studio.key}`}
                  className="mt-4 text-3xl leading-[1.1] tracking-[-0.025em] text-[var(--text-primary)] sm:text-4xl"
                >
                  {studio.title}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">{studio.lead}</p>
                <Link
                  href={studio.href}
                  className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]"
                >
                  Open the studio
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <ol className="lg:col-span-8">
              {studio.items.map((service, idx) => (
                <IndexRow
                  key={service.id}
                  index={idx}
                  href={`/services/${service.slug}`}
                  title={service.title}
                  description={service.shortDesc}
                  meta={<TagList items={service.toolsAndTech.slice(0, 4)} />}
                />
              ))}
            </ol>
          </section>
        ))}
      </div>

      <ServicesHubGlobalStrip />
    </main>
  );
}
