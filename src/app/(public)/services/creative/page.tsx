import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clapperboard, Film, Layers, Sparkles } from "lucide-react";
import { StudioType } from "@prisma/client";
import {
  getCreativeShowcaseSettings,
  getPublishedProjects,
  getPublishedServices,
} from "@/modules/cms/cms.repo";
import { CreativeCharacterVault } from "@/components/cms/CreativeCharacterVault";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildServiceJsonLd } from "@/lib/seo/schema";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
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
      {/* Hero Banner */}
      <section className="border-b border-[var(--border-subtle)] py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Services", href: "/services" },
              { label: "Creator Studio" },
            ]}
            className="mb-6"
          />
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[var(--accent-creative-ink)]">
                <Clapperboard className="h-3.5 w-3.5" aria-hidden="true" />
                Veyomint Creator Studio
              </span>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
                {showcase.heroHeadline}
              </h1>
              <p className="mt-4 max-w-2xl text-base text-[var(--text-secondary)] sm:text-lg">
                {showcase.heroSummary}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/contact?studio=creative"
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-6 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
                >
                  Start a Creative Project
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/portfolio/animation"
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-5 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-hover)]"
                >
                  <Film className="h-4 w-4" aria-hidden="true" />
                  Watch Full Productions
                </Link>
                <Link
                  href="/store"
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-[var(--border-tech)] bg-[var(--accent-tech-bg)] px-5 text-sm font-semibold text-[var(--accent-tech-ink)] transition hover:opacity-90"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Browse Asset Store
                </Link>
              </div>
              <p className="mt-4 text-xs text-[var(--text-muted)]">
                Creator Studio Direct:{" "}
                <a
                  href="https://wa.me/918815828455"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[var(--accent-creative-ink)] hover:underline"
                >
                  +91 88158 28455 (WhatsApp / Call)
                </a>
              </p>
            </div>

            {/* Verified Visual Proof Stack */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[var(--border-creative)] bg-[var(--bg-surface)] p-3 shadow-lg">
                <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-[var(--bg-canvas)]">
                  <Image
                    src="/creative/projects/scary-kaala-chakra.png"
                    alt="Veyomint Creative Studio flagship 2D production still"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="object-cover"
                  />
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    { src: "/creative/projects/jadui-beej.jpg", alt: "Folklore environment still" },
                    { src: "/creative/projects/garib-pav-bhaji.png", alt: "Street drama frame" },
                    { src: "/creative/projects/vidhi-ka-vidhan.png", alt: "Mythological royal frame" },
                  ].map((thumb) => (
                    <div
                      key={thumb.src}
                      className="relative aspect-video overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                    >
                      <Image
                        src={thumb.src}
                        alt={thumb.alt}
                        fill
                        sizes="160px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Verified Studio Proof Metrics */}
          {showcase.metrics.length > 0 && (
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {showcase.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                >
                  <p className="text-2xl font-extrabold text-[var(--accent-creative-ink)]">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                    {metric.label}
                  </p>
                  {metric.detail && (
                    <p className="mt-1 text-xs text-[var(--text-muted)]">{metric.detail}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Flagship Creative Studio Productions */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-creative-ink)]">
              Original IP &amp; Client Showcase
            </p>
            <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
              Featured Animation Productions
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
              Explore our shipped 2D narrative films across horror suspense, Indian folklore, moral drama, and high-cadence Shorts.
            </p>
          </div>
          <Link
            href="/portfolio/animation"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-creative-ink)] hover:underline"
          >
            Browse All Animation Work <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {creativeProjects.map((project) => (
            <Link
              key={project.id}
              href={`/portfolio/${project.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition hover:border-[var(--border-creative)] hover:bg-[var(--bg-surface-hover)]"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[var(--bg-canvas)]">
                <Image
                  src={project.coverImageUrl}
                  alt={project.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  {project.caseStudy.creativeDiscipline && (
                    <span className="rounded-full bg-[var(--accent-creative-bg)] px-2.5 py-0.5 font-semibold text-[var(--accent-creative-ink)]">
                      {project.caseStudy.creativeDiscipline}
                    </span>
                  )}
                  {project.caseStudy.frameRate && (
                    <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-[var(--text-muted)]">
                      {project.caseStudy.frameRate}
                    </span>
                  )}
                  {project.caseStudy.durationLabel && (
                    <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-[var(--text-muted)]">
                      {project.caseStudy.durationLabel}
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-creative-ink)]">
                  {project.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-sm text-[var(--text-secondary)]">
                  {project.headline}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.technologies.slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 text-xs text-[var(--text-muted)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-semibold text-[var(--accent-creative-ink)]">
                  Inspect Storyboard &amp; Watch <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6-Step Studio Pipeline */}
      {showcase.pipelineSteps.length > 0 && (
        <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]/50 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-tech-ink)]">
              Studio Workflow
            </p>
            <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
              Our 6-Phase Animation Pipeline
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
              Transparent production milestones from script lock to retention-ready final export.
            </p>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {showcase.pipelineSteps.map((phase) => (
                <div
                  key={phase.step}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-creative-bg)] font-[var(--font-jetbrains-mono)] text-xs font-bold text-[var(--accent-creative-ink)]">
                    {phase.step}
                  </span>
                  <h3 className="mt-3 text-base font-bold text-[var(--text-primary)]">
                    {phase.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                    {phase.description}
                  </p>
                  {phase.deliverable && (
                    <p className="mt-3 text-xs font-medium text-[var(--text-muted)]">
                      Deliverable: {phase.deliverable}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Character Design & Rig Vault */}
      {showcase.characterVault.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-creative-ink)]">
              Character Model Sheets
            </p>
            <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
              Character Design &amp; Rigging Vault
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Click any character study to inspect proportions, costume construction, and turnaround anatomy.
            </p>
          </div>
          <CreativeCharacterVault items={showcase.characterVault} />
        </section>
      )}

      {/* Creator Studio Service Deliverables */}
      <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/40 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-creative-ink)]">
              Client Production Packages
            </p>
            <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
              Hire Veyomint Creator Studio
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Commission custom 2D series, character rigs, product explainers, or high-retention editing.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {services.map((service) => (
              <div
                key={service.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-bold">{service.title}</h3>
                    {service.badge && (
                      <span className="rounded-full bg-[var(--accent-creative-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-creative-ink)]">
                        {service.badge}
                      </span>
                    )}
                  </div>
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
                    className="text-sm font-semibold text-[var(--accent-creative-ink)] hover:underline"
                  >
                    View deliverables →
                  </Link>
                  <Link
                    href={`/contact?studio=creative&service=${encodeURIComponent(service.slug)}`}
                    className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
                  >
                    Book production
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Client Conversion Banner */}
          <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl border border-[var(--border-creative)] bg-[var(--bg-surface)] p-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-creative-ink)]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Commission Custom Animation
              </span>
              <h3 className="mt-2 text-2xl font-bold">
                Have a story, brand launch, or YouTube channel to scale?
              </h3>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                Share your script, runtime target, or visual reference and get a scoped production schedule from our studio team.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/contact?studio=creative"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-6 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
              >
                Request Creative Quote <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/academy"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-[var(--border-medium)] px-5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                Learn Our Pipeline
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
