import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StudioType } from "@prisma/client";
import {
  getCreativeShowcaseSettings,
  getPublishedProjects,
  getPublishedServices,
} from "@/modules/cms/cms.repo";
import { CreativeCharacterVault } from "@/components/cms/CreativeCharacterVault";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildServiceJsonLd } from "@/lib/seo/schema";
import { PageHeader } from "@/components/layout/PageHeader";
import { IndexRow } from "@/components/layout/IndexRow";
import { SectionHeading } from "@/components/home/SectionHeading";
import { RollingText } from "@/components/motion/MotionPrimitives";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = buildPageMetadata({
  title: "Creator Studio — 2D/3D Animation & Character Production",
  description:
    "Original 2D narrative films, character rigging, storyboarding, motion graphics, and commercial animation pipelines by Veyomint Creator Studio.",
  path: "/services/creative",
});

export default async function CreativeStudioPage() {
  const [showcase, creativeProjects, services] = await Promise.all([
    getCreativeShowcaseSettings(),
    getPublishedProjects({ category: "animation" }),
    getPublishedServices(StudioType.CREATIVE),
  ]);

  return (
    <main>
      <JsonLd
        data={buildServiceJsonLd({
          title: "Veyomint Creator Studio",
          description:
            "2D and 3D character animation, rigging pipelines, storyboarding, and retention-ready creative video production.",
          path: "/services/creative",
          serviceType: "2D/3D Animation & Creative Studio",
        })}
      />
      {/* Hero */}
      <section className="border-b border-[var(--border-subtle)] pb-16 lg:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-end gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <PageHeader
                className="pb-0 sm:pb-0"
                breadcrumbs={[
                  { label: "Home", href: "/" },
                  { label: "Services", href: "/services" },
                  { label: "Creator Studio" },
                ]}
                label="Veyomint Creator Studio"
                title={showcase.heroHeadline}
                lead={showcase.heroSummary}
              >
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/contact?studio=creative"
                    className="group inline-flex h-12 items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-5 text-base font-semibold text-[var(--text-inverse)]"
                  >
                    <RollingText>Start a creative project</RollingText>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/portfolio/animation"
                    className="group inline-flex h-12 items-center gap-2 rounded-lg border border-[var(--border-subtle)] px-5 text-base font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-medium)]"
                  >
                    <RollingText>Watch productions</RollingText>
                  </Link>
                </div>
                <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--text-muted)]">
                  <a
                    href="https://wa.me/918815828455"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--text-primary)]"
                  >
                    WhatsApp · +91 88158 28455
                  </a>
                  <Link href="/store" className="hover:text-[var(--text-primary)]">
                    Browse the asset store →
                  </Link>
                </p>
              </PageHeader>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                <Image
                  src="/creative/projects/scary-kaala-chakra.png"
                  alt="Veyomint Creative Studio flagship 2D production still"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 520px"
                  className="object-cover"
                />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-3">
                {[
                  { src: "/creative/projects/jadui-beej.jpg", alt: "Folklore environment still" },
                  { src: "/creative/projects/garib-pav-bhaji.png", alt: "Street drama frame" },
                  { src: "/creative/projects/vidhi-ka-vidhan.png", alt: "Mythological royal frame" },
                ].map((thumb) => (
                  <div
                    key={thumb.src}
                    className="relative aspect-video overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                  >
                    <Image src={thumb.src} alt={thumb.alt} fill sizes="170px" className="object-cover" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {showcase.metrics.length > 0 && (
            <dl className="mt-16 grid grid-cols-2 border-t border-[var(--border-subtle)] lg:grid-cols-4">
              {showcase.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="border-b border-[var(--border-subtle)] py-8 pr-6 lg:border-b-0 lg:border-l lg:pl-8 lg:first:border-l-0 lg:first:pl-0"
                >
                  <dd className="text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl">
                    {metric.value}
                  </dd>
                  <dt className="mt-3 text-sm text-[var(--text-primary)]">{metric.label}</dt>
                  {metric.detail && (
                    <p className="mt-1 text-sm text-[var(--text-muted)]">{metric.detail}</p>
                  )}
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {/* Productions */}
      {creativeProjects.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <SectionHeading
            label="Original IP & client work"
            title="Featured productions."
            subtitle="Shipped 2D narrative films across horror suspense, Indian folklore, moral drama and Shorts."
            action={
              <Link
                href="/portfolio/animation"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]"
              >
                All animation work
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            }
          />

          <div className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
            {creativeProjects.map((project) => (
              <article key={project.id} className="group relative">
                <div className="relative aspect-video overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                  <Image
                    src={project.coverImageUrl}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 420px"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <p className="mt-5 flex flex-wrap gap-x-3 font-[var(--font-jetbrains-mono)] text-[11px] tracking-wider text-[var(--text-muted)] uppercase">
                  {[project.caseStudy.creativeDiscipline, project.caseStudy.frameRate, project.caseStudy.durationLabel]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                <h3 className="mt-2 text-xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                  <Link href={`/portfolio/${project.slug}`} className="after:absolute after:inset-0">
                    {project.title}
                  </Link>
                </h3>
                <p className="mt-2 line-clamp-2 text-base leading-relaxed text-[var(--text-secondary)]">
                  {project.headline}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Pipeline */}
      {showcase.pipelineSteps.length > 0 && (
        <section className="border-t border-[var(--border-subtle)] py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              label="Studio workflow"
              title="From script lock to final master."
              subtitle="Six production milestones, each with a clear deliverable."
            />
            <ol className="mt-14 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {showcase.pipelineSteps.map((phase) => (
                <li key={phase.step} className="border-t border-[var(--border-subtle)] py-8">
                  <span className="font-[var(--font-jetbrains-mono)] text-xs text-[var(--accent-creative-ink)]">
                    {String(phase.step).padStart(2, "0")}
                  </span>
                  <h3 className="mt-4 text-xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                    {phase.title}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-[var(--text-secondary)]">
                    {phase.description}
                  </p>
                  {phase.deliverable && (
                    <p className="mt-4 text-sm text-[var(--text-muted)]">→ {phase.deliverable}</p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Character vault */}
      {showcase.characterVault.length > 0 && (
        <section className="border-t border-[var(--border-subtle)] py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              label="Character model sheets"
              title="Design & rigging vault."
              subtitle="Open any character study to inspect proportions, costume construction and turnarounds."
            />
            <CreativeCharacterVault items={showcase.characterVault} />
          </div>
        </section>
      )}

      {/* Packages */}
      {services.length > 0 && (
        <section className="border-t border-[var(--border-subtle)] py-20 lg:py-28">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <SectionHeading
                  label="Production packages"
                  title="Hire the studio."
                  subtitle="Custom 2D series, character rigs, product explainers or high-retention editing."
                />
                <Link
                  href="/contact?studio=creative"
                  className="group mt-8 inline-flex h-12 items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-5 text-base font-semibold text-[var(--text-inverse)]"
                >
                  <RollingText>Request a quote</RollingText>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <ol className="lg:col-span-8">
              {services.map((service, idx) => (
                <IndexRow
                  key={service.id}
                  index={idx}
                  href={`/services/${service.slug}`}
                  title={service.title}
                  description={service.fullDesc}
                >
                  {service.deliverables.length > 0 && (
                    <ul className="mt-5 space-y-2 text-sm text-[var(--text-secondary)]">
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
          </div>
        </section>
      )}
    </main>
  );
}
