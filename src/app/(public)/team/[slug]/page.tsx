import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Award, Briefcase, ExternalLink, MapPin, Wrench } from "lucide-react";
import { getPublishedTeamMemberBySlug } from "@/modules/cms/cms.repo";
import { getNameInitials } from "@/modules/cms/cms.types";
import { toSafeAssetUrl, toSafeExternalUrl } from "@/lib/url";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildProfilePageJsonLd } from "@/lib/seo/schema";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const member = await getPublishedTeamMemberBySlug(slug);
  if (!member) return { title: "Team Member Not Found" };
  return buildPageMetadata({
    title: member.seoTitle ?? `${member.name} — ${member.role}`,
    description: member.metaDescription ?? member.bio.slice(0, 160),
    path: `/team/${member.slug}`,
    canonicalUrl: member.canonicalUrl,
    ogImageUrl: member.ogImageUrl ?? member.avatarUrl,
    type: "profile",
    noIndex: member.noIndex,
  });
}

export default async function TeamMemberProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const member = await getPublishedTeamMemberBySlug(slug);
  if (!member) notFound();

  const safeAvatar = toSafeAssetUrl(member.avatarUrl);
  const safeLinks = member.socialLinks
    .map((l) => ({ ...l, safeUrl: toSafeExternalUrl(l.url) }))
    .filter((item): item is { label: string; url: string; safeUrl: string } => Boolean(item.safeUrl));

  return (
    <main className="mx-auto max-w-5xl px-4 pt-8 pb-24 sm:px-6 lg:px-8">
      <JsonLd
        data={buildProfilePageJsonLd({
          name: member.name,
          jobTitle: member.role,
          description: member.bio,
          path: `/team/${member.slug}`,
          imageUrl: safeAvatar,
          sameAs: safeLinks.map((l) => l.safeUrl),
        })}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Team", href: "/team" },
          { label: member.name },
        ]}
        className="mb-4"
      />
      <Link
        href="/team"
        className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-tech-ink)] hover:underline"
      >
        ← Back to Team &amp; Engineering
      </Link>

      {/* Profile Header Card */}
      <section className="mt-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          {safeAvatar ? (
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-canvas)] sm:h-28 sm:w-28">
              <Image
                src={safeAvatar}
                alt={member.name}
                fill
                priority
                sizes="112px"
                unoptimized={safeAvatar.startsWith("http") || safeAvatar.startsWith("/api/media/")}
                className="object-cover"
              />
            </div>
          ) : (
            <div
              aria-hidden="true"
              className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-tech)] bg-[var(--accent-tech-bg)] text-2xl font-bold text-[var(--accent-tech-ink)] sm:h-28 sm:w-28"
            >
              {getNameInitials(member.name)}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-[var(--accent-tech-bg)] px-3 py-1 font-semibold text-[var(--accent-tech-ink)]">
                {member.department}
              </span>
              {member.location && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 py-1 text-[var(--text-muted)]">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {member.location}
                </span>
              )}
            </div>

            <h1 className="mt-2.5 text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl">
              {member.name}
            </h1>
            <p className="mt-1 text-base font-semibold text-[var(--accent-creative-ink)]">
              {member.role}
            </p>
            {member.specialization && (
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">{member.specialization}</p>
            )}
          </div>
        </div>

        <p className="mt-6 text-base leading-relaxed text-[var(--text-secondary)]">{member.bio}</p>

        {safeLinks.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[var(--border-subtle)] pt-5">
            {safeLinks.map((link) => (
              <a
                key={`${link.label}-${link.safeUrl}`}
                href={link.safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-hover)]"
              >
                {link.label}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ))}
          </div>
        )}
      </section>

      {/* Technical Skills & Expertise */}
      {member.capabilities.length > 0 && (
        <section className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 text-[var(--accent-tech-ink)]" aria-hidden="true" />
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">Technical Skills &amp; Expertise</h2>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {member.capabilities.map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)]"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Work Experience */}
      {member.experience.length > 0 && (
        <section className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-[var(--accent-tech-ink)]" aria-hidden="true" />
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">Work Experience</h2>
          </div>
          <div className="mt-5 space-y-6">
            {member.experience.map((exp, index) => (
              <div
                key={`${exp.company}-${exp.role}-${index}`}
                className="border-l-2 border-[var(--border-tech)] pl-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[var(--text-primary)]">{exp.role}</h3>
                  <span className="rounded-full bg-[var(--bg-canvas)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-muted)]">
                    {exp.period}
                  </span>
                </div>
                <p className="mt-0.5 text-sm font-medium text-[var(--accent-creative-ink)]">
                  {exp.company}
                  {exp.location ? ` • ${exp.location}` : ""}
                </p>
                {exp.highlights.length > 0 && (
                  <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm text-[var(--text-secondary)]">
                    {exp.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects & Achievements */}
      {member.achievements.length > 0 && (
        <section className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-[var(--accent-creative-ink)]" aria-hidden="true" />
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">Projects &amp; Achievements</h2>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {member.achievements.map((item, idx) => {
              const safeHref = toSafeExternalUrl(item.url);
              return (
                <div
                  key={`${item.title}-${idx}`}
                  className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                >
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">{item.title}</h3>
                    {item.subtitle && (
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">{item.subtitle}</p>
                    )}
                    {item.metric && (
                      <p className="mt-2 inline-block rounded-full bg-[var(--accent-creative-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-creative-ink)]">
                        {item.metric}
                      </p>
                    )}
                  </div>
                  {safeHref && (
                    <a
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-tech-ink)] hover:underline"
                    >
                      View Reference <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
