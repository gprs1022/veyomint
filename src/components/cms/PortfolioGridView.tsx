import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getPublishedProjects } from "@/modules/cms/cms.repo";
import { PageHeader } from "@/components/layout/PageHeader";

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
        <div className="grid gap-x-8 gap-y-16 md:grid-cols-2">
          {projects.map((project) => {
            const isCreative = project.studio === "CREATIVE";
            return (
              <article key={project.id} className="group relative">
                <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                  <Image
                    src={project.coverImageUrl}
                    alt={project.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 640px"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <span className="absolute right-4 bottom-4 inline-flex h-11 w-11 translate-y-2 items-center justify-center rounded-full bg-[var(--accent-creative)] text-[var(--text-inverse)] opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 font-[var(--font-jetbrains-mono)] text-[11px] tracking-wider text-[var(--text-muted)] uppercase">
                  <span>
                    {project.caseStudy.creativeDiscipline ??
                      (isCreative ? "Creator Studio" : "Technology Studio")}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{project.attribution}</span>
                </div>
                <h2 className="mt-2 text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                  <Link href={`/portfolio/${project.slug}`} className="after:absolute after:inset-0">
                    {project.title}
                  </Link>
                </h2>
                <p className="mt-2 line-clamp-2 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
                  {project.headline}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
