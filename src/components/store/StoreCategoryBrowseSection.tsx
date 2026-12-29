import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { StoreAssetCategory } from "@prisma/client";
import { STORE_CATEGORY_LABELS } from "@/modules/store/store.schema";
import {
  STORE_CATEGORY_META,
  sortStoreCategoryRows,
} from "@/modules/store/store-category.ui";

export function StoreCategoryBrowseSection({
  rows,
}: {
  rows: { category: StoreAssetCategory; count: number }[];
}) {
  const sorted = sortStoreCategoryRows(rows);
  if (sorted.length === 0) return null;

  const assetWord = (n: number) => (n === 1 ? "asset" : "assets");

  return (
    <section aria-labelledby="store-browse-categories">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="store-browse-categories" className="text-xl font-bold tracking-[-0.02em] sm:text-2xl">
            Browse by category
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Jump straight to rigs, backgrounds, bundles, and audio packs.
          </p>
        </div>
        <Link
          href="/store/shop"
          className="text-xs font-semibold text-[var(--accent-creative-ink)] hover:underline"
        >
          Full shop →
        </Link>
      </div>

      <ul className="mt-5 flex flex-wrap gap-2.5">
        {sorted.map((row) => {
          const meta = STORE_CATEGORY_META[row.category];
          const Icon = meta.icon;
          return (
            <li key={row.category} className="min-w-[min(100%,16.5rem)] flex-1 sm:max-w-[calc(50%-0.35rem)] lg:max-w-[calc(33.333%-0.45rem)]">
              <Link
                href={`/store/shop?category=${row.category}`}
                className="group flex h-full items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-3 transition hover:border-[color-mix(in_srgb,var(--accent-creative)_40%,var(--border-subtle))] hover:bg-[var(--bg-surface-hover)]"
              >
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[color-mix(in_srgb,var(--accent-creative)_25%,var(--border-subtle))] bg-[var(--accent-creative-bg)] text-[var(--accent-creative-ink)] transition group-hover:border-[color-mix(in_srgb,var(--accent-creative)_45%,var(--border-subtle))]"
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-[var(--text-primary)]">
                    {STORE_CATEGORY_LABELS[row.category]}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-[var(--text-muted)]">{meta.hint}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1">
                  <span className="font-[var(--font-jetbrains-mono)] text-[11px] font-semibold tabular-nums text-[var(--accent-creative-ink)]">
                    {row.count}
                  </span>
                  <span className="text-[9px] uppercase tracking-wide text-[var(--text-muted)]">
                    {assetWord(row.count)}
                  </span>
                </span>
                <ArrowRight
                  className="hidden h-4 w-4 shrink-0 text-[var(--text-muted)] opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block"
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}