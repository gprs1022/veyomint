import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPublishedTeamMembers } from "@/modules/cms/cms.repo";

export const metadata: Metadata = {
  title: "Team",
  description: "Meet the leadership and engineering & animation builders behind Veyomint.",
};

export default async function TeamPage() {
  const members = await getPublishedTeamMembers();

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
          Leadership &amp; Builders
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">The Team Behind Veyomint</h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          Honest, verifiable profiles of the engineers and creators shipping Veyomint products and cohorts.
        </p>
      </div>

      {members.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8">
          <p className="text-sm text-[var(--text-secondary)]">
            Team profiles load from PostgreSQL once seeded.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {members.map((member) => (
            <article
              key={member.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
            >
              <div className="flex items-center gap-4">
                {member.avatarUrl && (
                  <Image
                    src={member.avatarUrl}
                    alt={member.name}
                    width={56}
                    height={56}
                    className="h-14 w-14 rounded-full object-cover"
                  />
                )}
                <div>
                  <h2 className="text-xl font-bold">{member.name}</h2>
                  <p className="text-sm text-cyan-300">{member.role}</p>
                </div>
              </div>
              <p className="mt-4 text-sm text-[var(--text-secondary)]">{member.bio}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {member.capabilities.map((cap) => (
                  <span key={cap} className="rounded bg-white/5 px-2.5 py-1 text-xs text-[var(--text-muted)]">
                    {cap}
                  </span>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-3 border-t border-[var(--border-subtle)] pt-4 text-xs">
                {member.socialLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-emerald-300 hover:text-emerald-200"
                  >
                    {link.label} ↗
                  </a>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="mt-12 text-sm text-[var(--text-muted)]">
        Interested in collaborating?{" "}
        <Link href="/careers" className="text-cyan-300 underline">
          Check Careers
        </Link>
        .
      </div>
    </main>
  );
}
