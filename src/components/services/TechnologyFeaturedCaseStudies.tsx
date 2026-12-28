import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import type { getPublishedProjects } from "@/modules/cms/cms.repo";

type TechProject = Awaited<ReturnType<typeof getPublishedProjects>>[number];

const COVER_FALLBACK: Record<string, string> = {
  "veyomint-digital-platform": "/og-image.png",
};

function resolveCover(project: TechProject) {
  const url = project.coverImageUrl?.trim();
  if (url && url !== "/banner.png") return url;
  return COVER_FALLBACK[project.slug] ?? "/og-image.png";
}

function isRemote(src: string) {
  return src.startsWith("http") || src.startsWith("/api/media/");
}

export function pickTechProjects(projects: TechProject[]) {
  return projects
    .filter(
      (p) =>
        p.studio === "TECHNOLOGY" && (p.category === "apps" || p.category === "websites"),
    )
    .sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return a.title.localeCompare(b.title);
    })
    .slice(0, 4);
}

function CaseStudyCard({
  project,
  featured = false,
}: {
  project: TechProject;
  featured?: boolean;
}) {
  const cover = resolveCover(project);
  const problem = project.caseStudy.problemOrBrief ?? project.headline;
  const solution = project.caseStudy.outcome ?? project.summary;
  const liveHref = project.publicUrl ?? null;

  return (
    <article
      className={`group relative flex h-full min-w-0 flex-col overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] transition-colors hover:border-[var(--border-medium)] ${
        featured ? "lg:col-span-2 lg:row-span-2" : ""
      }`}
    >
      <div className={`relative w-full bg-[var(--bg-surface)] ${featured ? "aspect-[16/10]" : "aspect-video"}`}>
        <Image
          src={cover}
          alt={project.title}
          fill
          sizes={featured ? "(max-width: 1024px) 100vw, 66vw" : "(max-width: 1024px) 100vw, 33vw"}
          unoptimized={isRemote(cover)}
          className="object-contain p-2 sm:object-cover sm:p-0"
        />
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="font-[var(--font-jetbrains-mono)] text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
          {project.category} · {project.year}
        </p>
        <h3 className="mt-2 text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-xl">
          <Link href={`/portfolio/${project.slug}`} className="after:absolute after:inset-0">
            {project.title}
          </Link>
        </h3>
        <dl className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          <div>
            <dt className="text-xs font-semibold text-[var(--text-muted)]">Problem</dt>
            <dd className="mt-1 line-clamp-3">{problem}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-[var(--text-muted)]">Solution</dt>
            <dd className="mt-1 line-clamp-3">{solution}</dd>
          </div>
        </dl>
        {project.technologies.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {project.technologies.slice(0, featured ? 6 : 4).map((tech) => (
              <li
                key={tech}
                className="rounded-full border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] text-[var(--text-secondary)]"
              >
                {tech}
              </li>
            ))}
          </ul>
        )}
        <div className="relative z-10 mt-5 flex flex-wrap gap-3 text-xs font-semibold">
          <Link
            href={`/portfolio/${project.slug}`}
            className="inline-flex min-h-11 items-center gap-1 text-[var(--text-primary)] hover:underline"
          >
            Case study
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          {liveHref && (
            <a
              href={liveHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1 text-[var(--accent-creative-ink)] hover:underline"
            >
              Live link
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function TechnologyFeaturedCaseStudies({ projects }: { projects: TechProject[] }) {
  const items = pickTechProjects(projects);
  const featured = items[0];
  if (!featured) return null;

  const compact = items.slice(1);

  return (
    <section
      className="border-t border-[var(--border-subtle)] py-12 sm:py-16"
      aria-labelledby="tech-featured-case-studies"
    >
      <h2
        id="tech-featured-case-studies"
        className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl"
      >
        Featured case studies
      </h2>
      <p className="mt-3 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">
        Shipped technology work from the portfolio — problem, solution, stack, and live links where available.
      </p>
      <div className="mt-8 grid min-w-0 gap-4 lg:grid-cols-3 lg:grid-rows-2 lg:gap-5">
        <CaseStudyCard project={featured} featured />
        {compact.map((project) => (
          <CaseStudyCard key={project.id} project={project} />
        ))}
      </div>
      <Link
        href="/portfolio/apps"
        className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--text-primary)] hover:underline"
      >
        All app &amp; platform work
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  );
}