import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { getPublishedLocations } from "@/modules/seo/seo.repo";

export const metadata: Metadata = buildPageMetadata({
  title: "Locations — Delhi NCR & Madhya Pradesh",
  description:
    "Explore Veyomint software engineering, mobile app development, AI automation, and 2D/3D creative services across Noida, Delhi NCR, Gurugram, Bhopal, Indore, and India.",
  path: "/locations",
});

export default async function LocationsIndexPage() {
  const locations = await getPublishedLocations();

  return (
    <main className="mx-auto max-w-6xl px-4 pt-8 pb-24 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Locations" }]} className="mb-6" />

      <div className="max-w-3xl">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-tech-ink)]">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          Regional Delivery &amp; Partnerships
        </p>
        <h1 className="mt-2 text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl">
          Serving Delhi NCR, Madhya Pradesh &amp; Founders Across India
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          Veyomint collaborates directly with teams across Noida, Greater Noida, Gurugram, Delhi, Bhopal, Indore, Satna, and remote-first clients nationwide across mobile engineering, web platforms, AI automation, and 2D/3D animation.
        </p>
      </div>

      {locations.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8">
          <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">National &amp; Regional Service Inquiries</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Regional landing hubs are managed from Super Admin SEO Manager. Reach out directly for project scoping across Delhi NCR, Madhya Pradesh, or pan-India remote engagements.
          </p>
          <Link
            href="/contact"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-sm font-semibold text-[var(--text-inverse)]"
          >
            Start a Project <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {locations.map((loc) => (
            <Link
              key={loc.id}
              href={`/locations/${loc.slug}`}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition hover:border-[var(--border-tech)] hover:bg-[var(--bg-surface-hover)]"
            >
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-creative-ink)]">
                  {loc.region}
                </span>
                <h2 className="mt-1.5 text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                  {loc.city}
                </h2>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  {loc.heroSummary}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-tech-ink)]">
                Explore {loc.city} services <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
