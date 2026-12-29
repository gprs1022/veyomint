"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CreatorMarketplaceCard } from "@/components/store/CreatorMarketplaceCard";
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
          href="/store/creators/apply"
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
        <ul className="mt-6 grid auto-rows-fr min-w-0 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((creator) => (
            <li key={creator.id} className="min-h-0">
              <CreatorMarketplaceCard creator={creator} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}