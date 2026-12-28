import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedBlogPosts } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { PageHeader } from "@/components/layout/PageHeader";
import { IndexRow } from "@/components/layout/IndexRow";
import { estimateReadingMinutesFromText } from "@/lib/read-time";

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
    <main className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <PageHeader
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Blog" }]}
        label="Veyomint Journal"
        title="Notes from the studio."
        lead="Practical guides across Next.js, PostgreSQL, mobile architecture and 2D/3D animation."
      >
        <nav aria-label="Blog categories" className="flex flex-wrap gap-2">
          {BLOG_FILTERS.map((filter) => (
            <Link
              key={filter.key}
              href={filter.key === "all" ? "/blog" : `/blog?category=${filter.key}`}
              aria-current={activeCategory === filter.key ? "page" : undefined}
              className="filter-chip"
            >
              {filter.label}
            </Link>
          ))}
        </nav>
      </PageHeader>

      {posts.length === 0 ? (
        <p className="border-t border-[var(--border-subtle)] py-16 text-center text-[var(--text-secondary)]">
          No articles published in this category yet.
        </p>
      ) : (
        <ol>
          {posts.map((post, idx) => (
            <IndexRow
              key={post.id}
              index={idx}
              href={`/blog/${post.slug}`}
              title={post.title}
              description={post.excerpt}
              meta={
                <p className="font-[var(--font-jetbrains-mono)] text-[11px] tracking-wider text-[var(--text-muted)] uppercase">
                  {post.category} · {estimateReadingMinutesFromText(post.excerpt)} min read
                </p>
              }
            />
          ))}
        </ol>
      )}
    </main>
  );
}
