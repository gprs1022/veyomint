import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedJobPostings } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildJobPostingJsonLd } from "@/lib/seo/schema";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { IndexRow } from "@/components/layout/IndexRow";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = buildPageMetadata({
  title: "Careers",
  description:
    "Open software engineering, AI automation, and 2D/3D animation opportunities at Veyomint.",
  path: "/careers",
});

export default async function CareersPage() {
  const jobs = await getPublishedJobPostings();

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      {jobs.length > 0 && (
        <JsonLd
          data={jobs.map((job) =>
            buildJobPostingJsonLd({
              title: job.title,
              description: `${job.department} — ${job.locationType} (${job.employmentType})`,
              path: `/careers/${job.slug}`,
              employmentType: job.employmentType,
              location: job.locationType,
              datePosted: job.createdAt,
            }),
          )}
        />
      )}
      <PageHeader
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Careers" }]}
        label="Careers at Veyomint"
        title="Build with us."
        lead="We work with people who care about clean engineering and visual craft."
      />

      {jobs.length === 0 ? (
        <div className="grid gap-8 border-t border-[var(--border-subtle)] pt-10 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
              No open positions right now.
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
              You are still welcome to share your portfolio or animation showreel for upcoming collaborations.
            </p>
          </div>
          <Link
            href="/contact"
            className="group inline-flex h-12 items-center gap-2 self-start rounded-lg border border-[var(--border-medium)] px-5 text-base font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--text-primary)]"
          >
            Share your portfolio
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <ol>
          {jobs.map((job, idx) => (
            <IndexRow
              key={job.id}
              index={idx}
              href={`/careers/${job.slug}`}
              title={job.title}
              meta={
                <p className="font-[var(--font-jetbrains-mono)] text-[11px] tracking-wider text-[var(--text-muted)] uppercase">
                  {job.department} · {job.locationType} · {job.employmentType}
                </p>
              }
            />
          ))}
        </ol>
      )}
    </main>
  );
}
