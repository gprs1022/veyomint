import type { Metadata } from "next";
import Link from "next/link";
import { StudioType } from "@prisma/client";
import { getPublishedServices } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

export const metadata: Metadata = buildPageMetadata({
  title: "Studios & Services — Software, AI, Mobile & Animation",
  description:
    "Explore Veyomint Technology Studio (mobile apps, Next.js, AI automation, custom software) and Creator Studio (2D/3D animation, motion graphics, video editing).",
  path: "/services",
});

export default async function ServicesHubPage() {
  const services = await getPublishedServices();
  const tech = services.filter((s) => s.studio === StudioType.TECHNOLOGY);
  const creative = services.filter((s) => s.studio === StudioType.CREATIVE);

  return (
    <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Services" }]} className="mb-6" />
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
          Veyomint Studios
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          Technology Studio &amp; Creator Studio
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          Engage either studio independently or combine software engineering with animated storytelling.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/services/technology"
            className="rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-400/20"
          >
            Technology Studio ({tech.length})
          </Link>
          <Link
            href="/services/creative"
            className="rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-200 hover:bg-emerald-400/20"
          >
            Creator Studio ({creative.length})
          </Link>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-cyan-200">Technology Studio</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {tech.map((service) => (
            <Link
              key={service.id}
              href={`/services/${service.slug}`}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition hover:border-cyan-400/40 hover:bg-[var(--bg-surface-hover)]"
            >
              <h3 className="text-lg font-semibold">{service.title}</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">{service.shortDesc}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {service.toolsAndTech.slice(0, 3).map((tool) => (
                  <span key={tool} className="rounded bg-white/5 px-2 py-0.5 text-xs text-[var(--text-muted)]">
                    {tool}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-bold text-emerald-200">Creator Studio</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {creative.map((service) => (
            <Link
              key={service.id}
              href={`/services/${service.slug}`}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition hover:border-emerald-400/40 hover:bg-[var(--bg-surface-hover)]"
            >
              <h3 className="text-lg font-semibold">{service.title}</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">{service.shortDesc}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {service.toolsAndTech.slice(0, 3).map((tool) => (
                  <span key={tool} className="rounded bg-white/5 px-2 py-0.5 text-xs text-[var(--text-muted)]">
                    {tool}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
