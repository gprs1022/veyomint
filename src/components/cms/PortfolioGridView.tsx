import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getPublishedProjects } from "@/modules/cms/cms.repo";

const CATEGORY_TABS = [
  { label: "All Work", href: "/portfolio", key: undefined },
  { label: "Apps", href: "/portfolio/apps", key: "apps" },
  { label: "Websites", href: "/portfolio/websites", key: "websites" },
  { label: "Animation & Creative", href: "/portfolio/animation", key: "animation" },
] as const;

export async function PortfolioGridView({
  category,
  title,
  description,
}: {
  category?: "apps" | "websites" | "animation";
  title: string;
  description: string;
}) {
  const projects = await getPublishedProjects({ category });

  return (
    <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
          Veyomint Portfolio
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">{description}</p>
      </div>

      {/* Category Tabs */}
      <nav aria-label="Portfolio categories" className="mt-8 flex flex-wrap gap-2">
        {CATEGORY_TABS.map((tab) => {
          const active = tab.key === category;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                active
                  ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-200"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      {projects.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
          <p className="text-base font-medium text-[var(--text-primary)]">
            No published projects in this category yet.
          </p>
          <Link
            href="/contact"
            className="mt-4 inline-flex rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-sm font-semibold text-[var(--text-inverse)]"
          >
            Start a Project
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const isCreative = project.studio === "CREATIVE";
            return (
              <Link
                key={project.id}
                href={`/portfolio/${project.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition hover:border-[var(--border-medium)] hover:bg-[var(--bg-surface-hover)]"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[var(--bg-elevated)]">
                  <Image
                    src={project.coverImageUrl}
                    alt={project.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition duration-300 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-medium ${
                        isCreative
                          ? "bg-emerald-400/15 text-emerald-300"
                          : "bg-cyan-400/15 text-cyan-300"
                      }`}
                    >
                      {isCreative ? "Creator Studio" : "Technology Studio"}
                    </span>
                    <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-[var(--text-muted)]">
                      {project.attribution}
                    </span>
                  </div>
                  <h2 className="mt-3 text-lg font-semibold text-[var(--text-primary)] group-hover:text-cyan-200">
                    {project.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-sm text-[var(--text-secondary)]">
                    {project.headline}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5 pt-2">
                    {project.technologies.slice(0, 3).map((tech) => (
                      <span
                        key={tech}
                        className="rounded bg-white/5 px-2 py-0.5 text-xs text-[var(--text-muted)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-semibold text-cyan-300">
                    Read Case Study <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
