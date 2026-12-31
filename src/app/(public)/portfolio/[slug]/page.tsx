import type { Metadata } from "next";
import { OptimizedImage } from "@/components/shared/OptimizedImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clapperboard, ExternalLink, Film } from "lucide-react";
import { getPublishedProjectBySlug } from "@/modules/cms/cms.repo";
import { extractYouTubeVideoId, toSafeExternalUrl } from "@/lib/url";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildCreativeWorkJsonLd } from "@/lib/seo/schema";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };
  return buildPageMetadata({
    title: project.seoTitle ?? project.title,
    description: project.metaDescription ?? project.headline,
    path: `/portfolio/${project.slug}`,
    canonicalUrl: project.canonicalUrl,
    ogImageUrl: project.ogImageUrl ?? project.coverImageUrl,
    noIndex: project.noIndex,
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) notFound();

  const youtubeId =
    project.caseStudy.youtubeEmbedId ?? extractYouTubeVideoId(project.demoVideoUrl);
  const safePublicUrl = toSafeExternalUrl(project.publicUrl);
  const gallery = project.caseStudy.galleryImages ?? [];
  const characterSheets = project.caseStudy.characterSheets ?? [];

  return (
    <main className="mx-auto max-w-5xl px-4 pt-8 pb-24 sm:px-6 lg:px-8">
      <JsonLd
        data={buildCreativeWorkJsonLd({
          name: project.title,
          description: project.headline,
          path: `/portfolio/${project.slug}`,
          imageUrl: project.coverImageUrl,
          category: project.category,
          youtubeEmbedId: youtubeId,
        })}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Portfolio", href: "/portfolio" },
          { label: project.title },
        ]}
        className="mb-4"
      />
      <Link
        href={project.category === "animation" ? "/portfolio/animation" : "/portfolio"}
        className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-tech-ink)] hover:underline"
      >
        ← Back to {project.category === "animation" ? "Animation Portfolio" : "Portfolio"}
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-[var(--accent-tech-bg)] px-3 py-1 font-medium text-[var(--accent-tech-ink)]">
          {project.attribution}
        </span>
        {project.caseStudy.creativeDiscipline && (
          <span className="rounded-full bg-[var(--accent-creative-bg)] px-3 py-1 font-semibold text-[var(--accent-creative-ink)]">
            {project.caseStudy.creativeDiscipline}
          </span>
        )}
        {project.caseStudy.frameRate && (
          <span className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-[var(--text-secondary)]">
            {project.caseStudy.frameRate}
          </span>
        )}
        {project.caseStudy.durationLabel && (
          <span className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-[var(--text-secondary)]">
            {project.caseStudy.durationLabel}
          </span>
        )}
        <span className="text-[var(--text-muted)]">{project.year}</span>
      </div>

      <h1 className="mt-3 text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl">{project.title}</h1>
      <p className="mt-3 text-base text-[var(--text-secondary)]">{project.summary}</p>

      {/* Embedded YouTube Player or High-Res Cover */}
      {youtubeId ? (
        <div className="mt-8 overflow-hidden rounded-2xl border border-[var(--border-creative)] bg-black shadow-lg">
          <div className="relative aspect-video w-full">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`}
              title={project.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        </div>
      ) : (
        <div className="relative mt-8 aspect-video w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <OptimizedImage
            src={project.coverImageUrl}
            alt={project.title}
            imageType="portfolio"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 960px"
            className="object-cover"
          />
        </div>
      )}

      {/* Problem & Outcome */}
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {project.caseStudy.problemOrBrief && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">Problem &amp; Brief</h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {project.caseStudy.problemOrBrief}
            </p>
          </div>
        )}
        {project.caseStudy.outcome && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">Outcome</h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {project.caseStudy.outcome}
            </p>
          </div>
        )}
      </div>

      {/* Storyboard & Scene Gallery */}
      {gallery.length > 0 && (
        <section className="mt-10">
          <div className="flex items-center gap-2">
            <Film className="h-4 w-4 text-[var(--accent-creative-ink)]" aria-hidden="true" />
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">Storyboard &amp; Production Stills</h2>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {gallery.map((item) => (
              <figure
                key={item.url}
                className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
              >
                <div className="relative aspect-video w-full bg-[var(--bg-canvas)]">
                  <OptimizedImage
                    src={item.url}
                    alt={item.caption ?? project.title}
                    imageType="portfolio"
                    fill
                    sizes="(max-width: 768px) 100vw, 480px"
                    className="object-cover"
                  />
                </div>
                {item.caption && (
                  <figcaption className="px-4 py-2.5 text-xs text-[var(--text-secondary)]">
                    {item.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Associated Character Model Sheets */}
      {characterSheets.length > 0 && (
        <section className="mt-10">
          <div className="flex items-center gap-2">
            <Clapperboard className="h-4 w-4 text-[var(--accent-creative-ink)]" aria-hidden="true" />
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">Character Designs &amp; Rigs</h2>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {characterSheets.map((sheet) => (
              <div
                key={sheet.imageUrl}
                className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[var(--bg-canvas)]">
                  <OptimizedImage
                    src={sheet.imageUrl}
                    alt={sheet.name}
                    imageType="portfolio"
                    fill
                    sizes="(max-width: 768px) 100vw, 320px"
                    className="object-contain p-2"
                  />
                </div>
                <p className="mt-2.5 text-sm font-semibold text-[var(--text-primary)]">{sheet.name}</p>
                <p className="text-xs text-[var(--text-muted)]">{sheet.category}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-6">
        <div className="flex flex-wrap gap-2">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs text-[var(--text-secondary)]"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          {safePublicUrl && (
            <a
              href={safePublicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-medium)] px-4 py-2 text-sm font-medium hover:bg-[var(--bg-surface)]"
            >
              Visit Live <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
          <Link
            href={project.studio === "CREATIVE" ? "/contact?studio=creative" : "/contact"}
            className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
          >
            Build something similar
          </Link>
        </div>
      </div>
    </main>
  );
}
