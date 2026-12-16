import type { Metadata } from "next";
import Link from "next/link";
import { StudioType } from "@prisma/client";
import { getPublishedServices } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildServiceJsonLd } from "@/lib/seo/schema";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = buildPageMetadata({
  title: "Technology Studio — Web, Mobile, Flutter & AI Engineering",
  description:
    "Mobile apps (Flutter & Kotlin), full-stack Next.js & PostgreSQL platforms, custom enterprise software, UI/UX, and AI automation in Noida, Delhi NCR & India.",
  path: "/services/technology",
});

export default async function TechnologyStudioPage() {
  const services = await getPublishedServices(StudioType.TECHNOLOGY);

  return (
    <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <JsonLd
        data={buildServiceJsonLd({
          title: "Veyomint Technology Studio",
          description:
            "Full-stack web engineering, Flutter & Kotlin mobile app development, AI automation, and game development.",
          path: "/services/technology",
          serviceType: "Software Engineering & AI Development",
        })}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Services", href: "/services" },
          { label: "Technology Studio" },
        ]}
        className="mb-6"
      />
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
          Technology Studio
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          Software Engineering Built for Longevity
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          From Flutter and Android apps to Next.js + PostgreSQL systems, we deliver maintainable codebases with clean architecture.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {services.map((service) => (
          <div
            key={service.id}
            className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
          >
            <div>
              <h2 className="text-xl font-semibold">{service.title}</h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">{service.fullDesc}</p>
              <ul className="mt-4 list-disc space-y-1.5 pl-5 text-xs text-[var(--text-muted)]">
                {service.deliverables.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
              <Link
                href={`/services/${service.slug}`}
                className="text-sm font-semibold text-cyan-300 hover:text-cyan-200"
              >
                View deliverables →
              </Link>
              <Link
                href={`/contact?studio=technology&service=${encodeURIComponent(service.slug)}`}
                className="rounded-lg bg-[var(--accent-creative)] px-3.5 py-2 text-xs font-semibold text-[var(--text-inverse)]"
              >
                Scope this service
              </Link>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
