import type { Metadata } from "next";
import Link from "next/link";
import { getBrandAndContactSettings } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { SocialIconRow } from "@/components/layout/SocialLinks";
import { AboutExtendedSections } from "@/components/about/AboutExtendedSections";
import { ThesisInline } from "@/components/home/ThesisInline";

export const metadata: Metadata = buildPageMetadata({
  title: "About Veyomint",
  description:
    "Veyomint is a Technology Company and Creator Studio founded by Pradeep Singh uniting software engineering, 2D/3D animation, and Veyomint Academy.",
  path: "/about",
});

const PILLARS = [
  {
    title: "Technology Studio",
    body: "Production software and mobile apps in TypeScript, Next.js, PostgreSQL, Flutter and native Android, owned 100% by the client.",
    href: "/services/technology",
    cta: "Explore the studio",
  },
  {
    title: "Creator Studio",
    body: "Character-driven 2D and 3D animation and video stories, shaped by the ToonAcharya production pipeline.",
    href: "/services/creative",
    cta: "See the work",
  },
  {
    title: "Veyomint Academy",
    body: "Hands-on cohorts where aspiring creators learn the same production craft we use every day.",
    href: "/academy",
    cta: "Open the Academy",
  },
];

export default async function AboutPage() {
  const { brand } = await getBrandAndContactSettings();

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <PageHeader
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
        label={`About ${brand.name}`}
        title={brand.positioning}
        lead={
          <div className="space-y-3">
            <p>{brand.name} operates around one simple thesis:</p>
            <ThesisInline story={brand.story} className="text-base font-medium text-[var(--text-primary)] sm:text-lg" />
          </div>
        }
      />

      <ol className="grid border-t border-[var(--border-subtle)] md:grid-cols-3">
        {PILLARS.map((pillar, idx) => (
          <li
            key={pillar.title}
            className="group relative border-b border-[var(--border-subtle)] py-10 md:border-b-0 md:border-l md:px-8 md:first:border-l-0 md:first:pl-0"
          >
            <span className="font-[var(--font-jetbrains-mono)] text-xs text-[var(--text-muted)]">
              {String(idx + 1).padStart(2, "0")}
            </span>
            <h2 className="mt-6 text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
              <Link href={pillar.href} className="after:absolute after:inset-0">
                {pillar.title}
              </Link>
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">{pillar.body}</p>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              {pillar.cta}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </li>
        ))}
      </ol>

      <AboutExtendedSections />

      <section className="mt-20 flex flex-col gap-6 border-t border-[var(--border-subtle)] pt-10 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">Follow along</h2>
          <p className="mt-2 text-base text-[var(--text-secondary)]">
            Company announcements, engineering showcases and animation drops.
          </p>
        </div>
        <SocialIconRow variant="pill" />
      </section>
    </main>
  );
}
