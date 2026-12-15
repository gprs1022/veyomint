import type { Metadata } from "next";
import Link from "next/link";
import { getBrandAndContactSettings } from "@/modules/cms/cms.repo";

export const metadata: Metadata = {
  title: "About Veyomint",
  description:
    "Veyomint is a Technology Company and Creator Studio founded by Pradeep Singh uniting software engineering and animation storytelling.",
};

export default async function AboutPage() {
  const { brand } = await getBrandAndContactSettings();

  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
        About {brand.name}
      </p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
        {brand.positioning}
      </h1>
      <p className="mt-4 max-w-3xl text-base leading-relaxed text-[var(--text-secondary)]">
        {brand.name} operates around one simple thesis: <strong>{brand.story}</strong>.
        We engineer production software and mobile apps in our Technology Studio, produce
        2D/3D animation and video stories in our Creator Studio, and mentor aspiring
        animators inside Veyomint Academy.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h2 className="text-lg font-bold text-cyan-200">Technology Studio</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Clean TypeScript, Next.js, PostgreSQL, Flutter, and native Android architectures owned 100% by the client.
          </p>
          <Link href="/services/technology" className="mt-4 inline-block text-sm font-semibold text-cyan-300">
            Explore Technology Studio →
          </Link>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h2 className="text-lg font-bold text-emerald-200">Creator Studio &amp; Academy</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Character-driven 2D/3D animation pipelines shaped by ToonAcharya, plus hands-on cohorts in Veyomint Academy.
          </p>
          <Link href="/academy" className="mt-4 inline-block text-sm font-semibold text-emerald-300">
            Open Veyomint Academy →
          </Link>
        </div>
      </div>

      <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="text-lg font-bold">Verified Channels</h2>
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          {Object.entries(brand.socials).map(([key, url]) => (
            <a
              key={key}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-[var(--border-medium)] px-3.5 py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {key}
            </a>
          ))}
        </div>
      </div>
    </main>
  );
}
