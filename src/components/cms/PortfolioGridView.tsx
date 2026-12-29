import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getPublishedProjects } from "@/modules/cms/cms.repo";
import { PageHeader } from "@/components/layout/PageHeader";
import { OptimizedImage } from "@/components/shared/OptimizedImage";

const CATEGORY_TABS = [
  { label: "All Work", href: "/portfolio", key: undefined },
  { label: "Apps", href: "/portfolio/apps", key: "apps" },
  { label: "Websites", href: "/portfolio/websites", key: "websites" },
  { label: "Animation & Creative", href: "/portfolio/animation", key: "animation" },
] as const;

export async function PortfolioGridView({
  category,
  discipline,
  title,
  description,
}: {
  category?: "apps" | "websites" | "animation";
  discipline?: string;
  title: string;
  description: string;
}) {
  const allProjects = await getPublishedProjects({ category });

  const disciplines =
    category === "animation"
      ? Array.from(
          new Set(
            allProjects
              .map((p) => p.caseStudy.creativeDiscipline)
              .filter((d): d is string => Boolean(d)),
          ),
        )
      : [];

  const activeDiscipline =
    discipline && disciplines.includes(discipline) ? discipline : undefined;

  const projects = activeDiscipline
    ? allProjects.filter((p) => p.caseStudy.creativeDiscipline === activeDiscipline)
    : allProjects;

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <PageHeader
        breadcrumbs={[
          { label: "Home", href: "/" },
          ...(category
            ? [
                { label: "Portfolio", href: "/portfolio" },
                { label: CATEGORY_TABS.find((t) => t.key === category)?.label ?? "Work" },
              ]
            : [{ label: "Portfolio" }]),
        ]}
        label="Veyomint Portfolio"
        title={title}
        lead={description}
      >
        <nav aria-label="Portfolio categories" className="flex flex-wrap gap-2">
          {CATEGORY_TABS.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={tab.key === category ? "page" : undefined}
              className="filter-chip"
            >
              {tab.label}
            </Link>
          ))}
        </nav>

        {category === "animation" && disciplines.length > 0 && (
          <nav aria-label="Animation disciplines" className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {[{ label: "All animation", value: undefined as string | undefined }, ...disciplines.map((d) => ({ label: d, value: d }))].map(
              (item) => {
                const selected = activeDiscipline === item.value;
                return (
                  <Link
                    key={item.label}
                    href={
                      item.value
                        ? `/portfolio/animation?discipline=${encodeURIComponent(item.value)}`
                        : "/portfolio/animation"
                    }
                    aria-current={selected ? "page" : undefined}
                    className={`inline-flex items-center gap-2 transition-colors ${
                      selected
                        ? "text-[var(--text-primary)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {selected && (
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent-creative)]" />
                    )}
                    {item.label}
                  </Link>
                );
              },
            )}
          </nav>
        )}
      </PageHeader>

      {projects.length === 0 ? (
        <div className="border-t border-[var(--border-subtle)] py-16 text-center">
          <p className="text-lg text-[var(--text-primary)]">No published projects in this category yet.</p>
          <Link
            href="/portfolio"
            className="mt-4 inline-flex text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            See all work →
          </Link>
        </div>
      ) : (
        <ul className="mx-auto grid w-full auto-rows-fr gap-5 border-t border-[var(--border-subtle)] pt-10 sm:grid-cols-2 sm:gap-6 sm:pt-12 lg:max-w-5xl lg:gap-7">
          {projects.map((project) => {
            const isCreative = project.studio === "CREATIVE";
            const studioLabel =
              project.caseStudy.creativeDiscipline ??
              (isCreative ? "Creator Studio" : "Technology Studio");
            return (
              <li key={project.id} className="min-h-0">
                <article className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-[border-color,box-shadow] duration-200 hover:border-[color-mix(in_srgb,var(--accent-creative)_28%,var(--border-subtle))]">
                  <div className="relative aspect-[16/9] shrink-0 overflow-hidden bg-[var(--bg-elevated)]">
                    <OptimizedImage
                      src={project.coverImageUrl}
                      alt=""
                      imageType="portfolio"
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 480px"
                      className="object-cover transition-transform duration-500 ease-out motion-reduce:transition-none group-hover:scale-[1.03]"
                    />
                    <span className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--accent-creative)_40%,transparent)] bg-[color-mix(in_srgb,var(--bg-canvas)_88%,transparent)] text-[var(--accent-creative-ink)] backdrop-blur-sm transition group-hover:bg-[var(--accent-creative)] group-hover:text-[var(--text-inverse)]">
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <p className="font-[var(--font-jetbrains-mono)] text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
                      <span>{studioLabel}</span>
                      <span aria-hidden="true" className="mx-1.5 text-[var(--border-medium)]">
                        ·
                      </span>
                      <span>{project.attribution}</span>
                    </p>
                    <h2 className="mt-2 text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-xl">
                      <Link
                        href={`/portfolio/${project.slug}`}
                        className="after:absolute after:inset-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                      >
                        {project.title}
                      </Link>
                    </h2>
                    <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {project.headline}
                    </p>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
