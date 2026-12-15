import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { getPublishedProjectBySlug } from "@/modules/cms/cms.repo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };
  return {
    title: project.title,
    description: project.headline,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) notFound();

  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <Link
        href="/portfolio"
        className="text-xs font-semibold uppercase tracking-wider text-cyan-300 hover:text-cyan-200"
      >
        ← Back to Portfolio
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-cyan-400/15 px-3 py-1 font-medium text-cyan-200">
          {project.attribution}
        </span>
        <span className="text-[var(--text-muted)]">{project.year}</span>
      </div>

      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{project.title}</h1>
      <p className="mt-3 text-base text-[var(--text-secondary)]">{project.summary}</p>

      <div className="relative mt-8 aspect-video w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <Image
          src={project.coverImageUrl}
          alt={project.title}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 960px"
          className="object-cover"
        />
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {project.caseStudy.problemOrBrief && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-lg font-semibold">Problem &amp; Brief</h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {project.caseStudy.problemOrBrief}
            </p>
          </div>
        )}
        {project.caseStudy.outcome && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-lg font-semibold">Outcome</h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {project.caseStudy.outcome}
            </p>
          </div>
        )}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-6">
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
          {project.publicUrl && (
            <a
              href={project.publicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-medium)] px-4 py-2 text-sm font-medium hover:bg-[var(--bg-surface)]"
            >
              Visit Live <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
          <Link
            href="/contact"
            className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-sm font-semibold text-[var(--text-inverse)]"
          >
            Build something similar
          </Link>
        </div>
      </div>
    </main>
  );
}
