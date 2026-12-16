import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedBlogPosts } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

export const metadata: Metadata = buildPageMetadata({
  title: "Blog & Engineering Insights",
  description:
    "Engineering notes, Flutter & Next.js architecture guides, AI automation insights, and 2D/3D animation breakdowns from Veyomint.",
  path: "/blog",
});

const BLOG_FILTERS = [
  { key: "all", label: "All Posts" },
  { key: "article", label: "Articles" },
  { key: "tutorial", label: "Tutorials" },
  { key: "breakdown", label: "Project Breakdowns" },
];

export default async function BlogListPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const activeCategory = params.category ?? "all";
  const posts = await getPublishedBlogPosts(activeCategory);

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Blog" }]} className="mb-6" />
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
          Veyomint Journal
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Blog &amp; Engineering Notes</h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          Practical guides across Next.js, PostgreSQL, mobile architecture, and 2D/3D animation.
        </p>
      </div>

      <nav aria-label="Blog categories" className="mt-8 flex flex-wrap gap-2">
        {BLOG_FILTERS.map((filter) => (
          <Link
            key={filter.key}
            href={filter.key === "all" ? "/blog" : `/blog?category=${filter.key}`}
            className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
              activeCategory === filter.key
                ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-200"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
            }`}
          >
            {filter.label}
          </Link>
        ))}
      </nav>

      {posts.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
          <p className="text-base font-medium">No articles published yet.</p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Articles published from the Admin Panel will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition hover:border-[var(--border-medium)] hover:bg-[var(--bg-surface-hover)]"
            >
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span className="uppercase">{post.category}</span>
                <span>{post.readingTimeMinutes} min read</span>
              </div>
              <h2 className="mt-3 text-lg font-bold">{post.title}</h2>
              <p className="mt-2 line-clamp-3 text-sm text-[var(--text-secondary)]">
                {post.excerpt}
              </p>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
