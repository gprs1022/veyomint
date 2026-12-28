import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedBlogPostBySlug } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBlogPostingJsonLd } from "@/lib/seo/schema";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { MarkdownContent } from "@/components/cms/MarkdownContent";
import { estimateReadingMinutesFromText } from "@/lib/read-time";

function toIsoDate(value: Date | string | null | undefined): string | undefined {
  if (!value) return undefined;
  if (typeof value === "string") return value;
  return value.toISOString();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);
  if (!post) return { title: "Article Not Found" };
  return buildPageMetadata({
    title: post.seoTitle ?? post.title,
    description: post.metaDescription ?? post.excerpt,
    path: `/blog/${post.slug}`,
    canonicalUrl: post.canonicalUrl,
    ogImageUrl: post.ogImageUrl ?? post.coverImageUrl,
    type: "article",
    noIndex: post.noIndex,
    publishedTime: toIsoDate(post.publishedAt),
    modifiedTime: toIsoDate(post.updatedAt),
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);
  if (!post) notFound();

  return (
    <main className="mx-auto max-w-3xl px-4 pt-8 pb-24 sm:px-6">
      <JsonLd
        data={buildBlogPostingJsonLd({
          headline: post.title,
          description: post.excerpt,
          path: `/blog/${post.slug}`,
          imageUrl: post.coverImageUrl,
          authorName: post.author?.name ?? "Veyomint Editorial Team",
          publishedAt: post.publishedAt,
          updatedAt: post.updatedAt,
        })}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: post.title },
        ]}
        className="mb-4"
      />
      <Link href="/blog" className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-tech-ink)] hover:underline">
        ← Back to Blog
      </Link>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
        <span className="uppercase">{post.category}</span>
        <span>•</span>
        <span>{estimateReadingMinutesFromText(post.contentMarkdown)} min read</span>
        {post.author?.name && (
          <>
            <span>•</span>
            <span>By {post.author.name}</span>
          </>
        )}
      </div>
      <h1 className="mt-3 text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl">{post.title}</h1>
      <p className="mt-3 text-base text-[var(--text-secondary)]">{post.excerpt}</p>

      <article className="mt-8 border-t border-[var(--border-subtle)] pt-6">
        <MarkdownContent markdown={post.contentMarkdown} />
      </article>
    </main>
  );
}
