import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedJobBySlug } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildJobPostingJsonLd } from "@/lib/seo/schema";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { MarkdownContent } from "@/components/cms/MarkdownContent";
import { JobApplicationForm } from "@/components/cms/JobApplicationForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const job = await getPublishedJobBySlug(slug);
  if (!job) return { title: "Role Not Found" };
  return buildPageMetadata({
    title: `${job.title} — Careers`,
    description: `${job.department} (${job.locationType}, ${job.employmentType}) at Veyomint.`,
    path: `/careers/${job.slug}`,
  });
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const job = await getPublishedJobBySlug(slug);
  if (!job) notFound();

  return (
    <main className="mx-auto max-w-6xl px-4 pt-8 pb-24 sm:px-6 lg:px-8">
      <JsonLd
        data={buildJobPostingJsonLd({
          title: job.title,
          description: job.descriptionMd,
          path: `/careers/${job.slug}`,
          employmentType: job.employmentType,
          location: job.locationType,
          datePosted: job.createdAt,
        })}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Careers", href: "/careers" },
          { label: job.title },
        ]}
        className="mb-4"
      />
      <Link href="/careers" className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-tech-ink)]">
        ← All Open Roles
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h1 className="text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl">{job.title}</h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            {job.department} • {job.locationType} • {job.employmentType}
          </p>
          <div className="mt-8 border-t border-[var(--border-subtle)] pt-6">
            <MarkdownContent markdown={job.descriptionMd} />
          </div>
        </div>

        <aside className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-5">
          <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">Apply for this role</h2>
          <div className="mt-5">
            <JobApplicationForm jobSlug={job.slug} jobTitle={job.title} />
          </div>
        </aside>
      </div>
    </main>
  );
}
