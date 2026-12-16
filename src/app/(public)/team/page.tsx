import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedTeamMembers } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { TeamRosterView } from "@/components/cms/TeamRosterView";

export const metadata: Metadata = buildPageMetadata({
  title: "Team & Engineering Profiles",
  description:
    "Meet the software engineers, AI engineers, animators, and leadership building Veyomint Technology Studio, Creator Studio, and Veyomint Academy.",
  path: "/team",
});

export default async function TeamPage() {
  const members = await getPublishedTeamMembers();

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Team" }]} className="mb-6" />
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-tech-ink)]">
          Company — Team &amp; Engineering Profiles
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">The Team Behind Veyomint</h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          Meet the engineers, 2D animators, and builders shipping Veyomint apps, web platforms, and creative productions.
        </p>
      </div>

      <TeamRosterView members={members} />

      <div className="mt-12 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)]">
        Want to build with us across software engineering or 2D/3D animation?{" "}
        <Link href="/careers" className="font-semibold text-[var(--accent-tech-ink)] underline">
          Explore open roles
        </Link>
        .
      </div>
    </main>
  );
}
