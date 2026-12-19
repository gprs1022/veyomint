import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedJobPostings } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildJobPostingJsonLd } from "@/lib/seo/schema";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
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
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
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
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Careers" }]} className="mb-6" />
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-creative-ink)]">
          Careers at Veyomint
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Build With Us</h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          We collaborate with builders who care deeply about clean engineering and visual craft.
        </p>
      </div>

      {jobs.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8">
          <h2 className="text-lg font-semibold">No open positions right now</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            We do not have active listings today, but you are welcome to share your portfolio or animation showreel for upcoming collaborations.
          </p>
          <Link
            href="/contact"
            className="mt-5 inline-flex rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-sm font-semibold text-[var(--text-inverse)]"
          >
            Share Your Portfolio
          </Link>
        </div>
      ) : (
        <div className="mt-10 space-y-4">
          {jobs.map((job) => (
            <Link
              key={job.id}
              href={`/careers/${job.slug}`}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition hover:border-cyan-400/40 sm:flex-row sm:items-center"
            >
              <div>
                <h2 className="text-lg font-semibold">{job.title}</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {job.department} • {job.locationType} • {job.employmentType}
                </p>
              </div>
              <span className="text-sm font-semibold text-[var(--accent-tech-ink)]">Apply →</span>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
