import type { Metadata } from "next";
import Link from "next/link";
import { StudioType } from "@prisma/client";
import { getPublishedServices } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildServiceJsonLd } from "@/lib/seo/schema";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { IndexRow } from "@/components/layout/IndexRow";
import { RollingText } from "@/components/motion/MotionPrimitives";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = buildPageMetadata({
  title: "Technology Studio — Web, Mobile & AI",
  description:
    "Mobile apps (Flutter & Kotlin), full-stack Next.js & PostgreSQL platforms, custom enterprise software, UI/UX, and AI automation in Noida, Delhi NCR & India.",
  path: "/services/technology",
});

export default async function TechnologyStudioPage() {
  const services = await getPublishedServices(StudioType.TECHNOLOGY);

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <JsonLd
        data={buildServiceJsonLd({
          title: "Veyomint Technology Studio",
          description:
            "Full-stack web engineering, Flutter & Kotlin mobile app development, AI automation, and game development.",
          path: "/services/technology",
          serviceType: "Software Engineering & AI Development",
        })}
      />
      <PageHeader
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Services", href: "/services" },
          { label: "Technology Studio" },
        ]}
        label="Technology Studio"
        title={
          <>
            Software engineering
            <span className="block text-[var(--text-secondary)]">built for longevity.</span>
          </>
        }
        lead="From Flutter and Android apps to Next.js and PostgreSQL systems, we deliver maintainable codebases with clean architecture."
      >
        <Link
          href="/contact?studio=technology"
          className="group inline-flex h-12 items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-5 text-base font-semibold text-[var(--text-inverse)]"
        >
          <RollingText>Scope a project</RollingText>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </PageHeader>

      <ol>
        {services.map((service, idx) => (
          <IndexRow
            key={service.id}
            index={idx}
            href={`/services/${service.slug}`}
            title={service.title}
            description={service.fullDesc}
          >
            {service.deliverables.length > 0 && (
              <ul className="mt-5 grid gap-x-8 gap-y-2 text-sm text-[var(--text-secondary)] md:grid-cols-2">
                {service.deliverables.map((d) => (
                  <li key={d} className="flex gap-3">
                    <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--accent-creative)]" />
                    {d}
                  </li>
                ))}
              </ul>
            )}
          </IndexRow>
        ))}
      </ol>
    </main>
  );
}
