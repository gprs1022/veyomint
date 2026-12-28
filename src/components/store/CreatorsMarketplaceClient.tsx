"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BadgeCheck, ExternalLink } from "lucide-react";
import {
  CREATOR_ROLE_FILTERS,
  type CreatorRoleFilter,
  type MarketplaceCreator,
  filterMarketplaceCreators,
} from "@/modules/store/creators-marketplace";

const COMING_SOON_ROLES: CreatorRoleFilter[] = [
  "animator",
  "bg_designer",
  "character_designer",
  "video_editor",
];

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function CreatorsMarketplaceClient({
  creators,
  initialRole = "all",
}: {
  creators: MarketplaceCreator[];
  initialRole?: CreatorRoleFilter;
}) {
  const [role, setRole] = useState<CreatorRoleFilter>(initialRole);

  const visible = useMemo(() => filterMarketplaceCreators(creators, role), [creators, role]);
  const isComingSoonOnly = COMING_SOON_ROLES.includes(role) && visible.length === 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="font-[var(--font-jetbrains-mono)] text-xs text-[var(--text-muted)]">
        Apply → admin review → published here (personal phone/email hidden)
      </p>
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            Verified creators
          </h1>
          <p className="mt-2 max-w-xl text-sm text-[var(--text-secondary)]">
            Book voice and writing talent through Veyomint — transparent rates, studio-mediated WhatsApp intake.
          </p>
        </div>
        <Link
          href="/store/voice-artists/apply"
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)]"
        >
          Join our team
        </Link>
      </div>

      <div
        role="tablist"
        aria-label="Creator roles"
        className="mt-8 flex flex-wrap gap-2"
      >
        {CREATOR_ROLE_FILTERS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={role === tab.id}
            onClick={() => setRole(tab.id)}
            className="filter-chip min-h-11"
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isComingSoonOnly ? (
        <div className="mt-10 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Roster onboarding</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
            We publish animators, designers, and editors after demo review. Submit via Join our team or{" "}
            <Link href="/contact?studio=creative&inquiryType=hire" className="text-[var(--accent-creative-ink)] underline">
              hire request
            </Link>
            .
          </p>
        </div>
      ) : visible.length === 0 ? (
        <p className="mt-10 text-center text-sm text-[var(--text-secondary)]">
          No verified creators in this category yet. Check back after admin approval.
        </p>
      ) : (
        <ul className="mt-8 grid min-w-0 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((creator) => (
            <li key={creator.id}>
              <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                <div className="relative h-24 bg-[var(--bg-surface)]">
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-br from-[var(--bg-subtle)] to-[var(--bg-surface)]"
                  />
                  <div className="absolute -bottom-8 left-5 h-16 w-16 overflow-hidden rounded-full border-2 border-[var(--bg-canvas)] bg-[var(--bg-subtle)]">
                    <div className="relative flex h-full w-full items-center justify-center text-sm font-semibold text-[var(--text-primary)]">
                      {creator.avatarUrl ? (
                        <Image
                          src={creator.avatarUrl}
                          alt=""
                          fill
                          className="object-cover"
                          sizes="64px"
                          unoptimized={creator.avatarUrl.startsWith("/api/media/")}
                        />
                      ) : (
                        initials(creator.name)
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex flex-1 flex-col px-5 pt-10 pb-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold text-[var(--text-primary)]">{creator.name}</h2>
                    {creator.verified && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-creative-ink)]">
                        <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                        Verified
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">{creator.roleLabel}</p>
                  <p className="mt-3 line-clamp-2 text-sm text-[var(--text-secondary)]">{creator.niche}</p>
                  <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <dt className="text-[var(--text-muted)]">Rate</dt>
                      <dd className="mt-0.5 font-semibold tabular-nums text-[var(--text-primary)]">
                        {creator.rateLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-muted)]">Turnaround</dt>
                      <dd className="mt-0.5 text-[var(--text-secondary)]">{creator.turnaroundLabel}</dd>
                    </div>
                  </dl>
                  {creator.sampleHref && (
                    <audio controls preload="none" src={creator.sampleHref} className="mt-4 w-full" />
                  )}
                  <a
                    href={creator.hireHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)]"
                  >
                    Hire via Veyomint
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}