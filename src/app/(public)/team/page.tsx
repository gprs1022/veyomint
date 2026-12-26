import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedTeamMembers } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { PageHeader } from "@/components/layout/PageHeader";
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
    <main className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <PageHeader
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Team" }]}
        label="Company · Team"
        title="The people behind Veyomint."
        lead="The engineers, animators and builders shipping our apps, web platforms and productions."
      />

      <TeamRosterView members={members} />

      <p className="mt-16 border-t border-[var(--border-subtle)] pt-8 text-base text-[var(--text-secondary)]">
        Want to build with us across software engineering or 2D/3D animation?{" "}
        <Link href="/careers" className="font-semibold text-[var(--text-primary)] underline underline-offset-4">
          See open roles
        </Link>
      </p>
    </main>
  );
}
