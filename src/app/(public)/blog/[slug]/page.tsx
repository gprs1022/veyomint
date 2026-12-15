import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedBlogPostBySlug } from "@/modules/cms/cms.repo";
import { MarkdownContent } from "@/components/cms/MarkdownContent";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);
  if (!post) return { title: "Article Not Found" };
  return {
    title: post.title,
    description: post.excerpt,
  };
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
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <Link href="/blog" className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
        ← Back to Blog
      </Link>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
        <span className="uppercase">{post.category}</span>
        <span>•</span>
        <span>{post.readingTimeMinutes} min read</span>
        {post.author?.name && (
          <>
            <span>•</span>
            <span>By {post.author.name}</span>
          </>
        )}
      </div>
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{post.title}</h1>
      <p className="mt-3 text-base text-[var(--text-secondary)]">{post.excerpt}</p>

      <article className="mt-8 border-t border-[var(--border-subtle)] pt-6">
        <MarkdownContent markdown={post.contentMarkdown} />
      </article>
    </main>
  );
}
