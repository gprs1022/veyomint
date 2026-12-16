import type { Metadata } from "next";
import Link from "next/link";
import { getBrandAndContactSettings } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { SocialIconRow } from "@/components/layout/SocialLinks";

export const metadata: Metadata = buildPageMetadata({
  title: "About Veyomint",
  description:
    "Veyomint is a Technology Company and Creator Studio founded by Pradeep Singh uniting software engineering, 2D/3D animation, and Veyomint Academy.",
  path: "/about",
});

export default async function AboutPage() {
  const { brand } = await getBrandAndContactSettings();

  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} className="mb-6" />
      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-tech-ink)]">
        About {brand.name}
      </p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
        {brand.positioning}
      </h1>
      <p className="mt-4 max-w-3xl text-base leading-relaxed text-[var(--text-secondary)]">
        {brand.name} operates around one simple thesis: <strong>{brand.story}</strong>.
        We engineer production software and mobile apps in our Technology Studio, produce
        2D/3D animation and video stories in our Creator Studio, and mentor aspiring
        creators inside Veyomint Academy.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h2 className="text-lg font-bold text-[var(--accent-tech-ink)]">Technology Studio</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Clean TypeScript, Next.js, PostgreSQL, Flutter, and native Android architectures owned 100% by the client.
          </p>
          <Link href="/services/technology" className="mt-4 inline-block text-sm font-semibold text-[var(--accent-tech-ink)] hover:underline">
            Explore Technology Studio →
          </Link>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h2 className="text-lg font-bold text-[var(--accent-creative-ink)]">Creator Studio &amp; Academy</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Character-driven 2D/3D animation pipelines shaped by ToonAcharya, plus hands-on cohorts in Veyomint Academy.
          </p>
          <Link href="/academy" className="mt-4 inline-block text-sm font-semibold text-[var(--accent-creative-ink)] hover:underline">
            Open Veyomint Academy →
          </Link>
        </div>
      </div>

      <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="text-lg font-bold">Connect With Veyomint</h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Follow official company announcements, engineering showcases, and animation drops.
        </p>
        <div className="mt-4">
          <SocialIconRow variant="card" />
        </div>
      </div>
    </main>
  );
}
