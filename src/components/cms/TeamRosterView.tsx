"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink, MapPin } from "lucide-react";
import { toSafeAssetUrl, toSafeExternalUrl } from "@/lib/url";
import { getNameInitials, type TeamAchievementItem, type TeamExperienceItem } from "@/modules/cms/cms.types";

export interface TeamMemberProfile {
  id: string;
  slug: string;
  name: string;
  role: string;
  department: string;
  specialization: string | null;
  location: string | null;
  bio: string;
  avatarUrl: string | null;
  capabilities: string[];
  socialLinks: Array<{ label: string; url: string }>;
  experience: TeamExperienceItem[];
  achievements: TeamAchievementItem[];
}

export function TeamRosterView({ members }: { members: TeamMemberProfile[] }) {
  const departments = useMemo(() => {
    const unique = Array.from(new Set(members.map((m) => m.department).filter(Boolean)));
    return ["All", ...unique];
  }, [members]);

  const [selectedDept, setSelectedDept] = useState("All");

  const visibleMembers = useMemo(() => {
    if (selectedDept === "All") return members;
    return members.filter((m) => m.department === selectedDept);
  }, [members, selectedDept]);

  if (members.length === 0) {
    return (
      <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8">
        <p className="text-sm text-[var(--text-secondary)]">
          Published team profiles will appear here once added from the Super Admin CMS.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Team departments">
        {departments.map((dept) => {
          const active = dept === selectedDept;
          return (
            <button
              key={dept}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedDept(dept)}
              className={`rounded-lg border px-4 py-2 text-xs font-semibold transition ${
                active
                  ? "border-[var(--border-tech)] bg-[var(--accent-tech-bg)] text-[var(--accent-tech-ink)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              }`}
            >
              {dept}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {visibleMembers.map((member) => {
          const safeAvatar = toSafeAssetUrl(member.avatarUrl);
          const safeLinks = member.socialLinks
            .map((link) => ({ ...link, safeUrl: toSafeExternalUrl(link.url) }))
            .filter((item): item is { label: string; url: string; safeUrl: string } => Boolean(item.safeUrl));

          return (
            <article
              key={member.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition hover:border-[var(--border-medium)]"
            >
              <div>
                <div className="flex items-start gap-4">
                  {safeAvatar ? (
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-canvas)]">
                      <Image
                        src={safeAvatar}
                        alt={member.name}
                        fill
                        sizes="64px"
                        unoptimized={safeAvatar.startsWith("http") || safeAvatar.startsWith("/api/media/")}
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-tech)] bg-[var(--accent-tech-bg)] text-base font-bold text-[var(--accent-tech-ink)]"
                    >
                      {getNameInitials(member.name)}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[var(--accent-tech-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-tech-ink)]">
                        {member.department}
                      </span>
                      {member.location && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                          <MapPin className="h-3 w-3" aria-hidden="true" />
                          {member.location}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-1.5 text-xl font-bold text-[var(--text-primary)]">
                      <Link href={`/team/${member.slug}`} className="hover:text-[var(--accent-tech-ink)]">
                        {member.name}
                      </Link>
                    </h2>
                    <p className="text-sm font-medium text-[var(--accent-creative-ink)]">{member.role}</p>
                  </div>
                </div>

                {member.specialization && (
                  <p className="mt-3 text-xs font-medium text-[var(--text-muted)]">
                    Specialization: {member.specialization}
                  </p>
                )}

                <p className="mt-3 text-sm text-[var(--text-secondary)]">{member.bio}</p>

                {member.capabilities.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {member.capabilities.slice(0, 6).map((cap) => (
                      <span
                        key={cap}
                        className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--text-secondary)]"
                      >
                        {cap}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4 text-xs">
                <div className="flex flex-wrap gap-3">
                  {safeLinks.slice(0, 3).map((link) => (
                    <a
                      key={link.label}
                      href={link.safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      {link.label}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ))}
                </div>
                <Link
                  href={`/team/${member.slug}`}
                  className="inline-flex items-center gap-1 font-semibold text-[var(--accent-tech-ink)] hover:underline"
                >
                  Full Profile <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
