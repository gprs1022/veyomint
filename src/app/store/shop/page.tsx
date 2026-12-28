import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { StoreAssetCategory } from "@prisma/client";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { getStoreCategoryCounts, listPublishedStoreAssets } from "@/modules/store/store.repo";
import { STORE_CATEGORY_LABELS } from "@/modules/store/store.schema";
import { StoreAssetCard } from "@/components/store/StoreAssetCard";
import { ShopSortSelect } from "@/components/store/ShopSortSelect";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Digital Asset Shop — Browse Rigs & Backgrounds",
  description:
    "Browse and filter commercial 2D/3D character rigs, PSD backgrounds, horror scenes, and creator bundles on Veyomint Creative Store.",
  path: "/store/shop",
});

const ALL_CATEGORIES = Object.keys(STORE_CATEGORY_LABELS) as StoreAssetCategory[];

function buildFilterHref(opts: { category?: string; q?: string; sort?: string }) {
  const params = new URLSearchParams();
  if (opts.category) params.set("category", opts.category);
  if (opts.q) params.set("q", opts.q);
  if (opts.sort && opts.sort !== "recommended") params.set("sort", opts.sort);
  const qs = params.toString();
  return qs ? `/store/shop?${qs}` : "/store/shop";
}

export default async function StoreShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; sort?: string }>;
}) {
  const params = await searchParams;
  const activeCategory = ALL_CATEGORIES.includes(params.category as StoreAssetCategory)
    ? (params.category as StoreAssetCategory)
    : undefined;
  const searchQuery = params.q?.trim() ?? "";
  const sort =
    params.sort === "latest" ||
    params.sort === "price-asc" ||
    params.sort === "price-desc" ||
    params.sort === "rating"
      ? params.sort
      : "recommended";

  const [assets, categoryCounts] = await Promise.all([
    listPublishedStoreAssets({
      category: activeCategory,
      search: searchQuery || undefined,
      sort,
    }),
    getStoreCategoryCounts(),
  ]);

  const countMap = new Map(categoryCounts.map((c) => [c.category, c.count]));
  const visibleCategories = ALL_CATEGORIES.filter((cat) => (countMap.get(cat) ?? 0) > 0 || cat === activeCategory);
  const hasFilters = Boolean(activeCategory || searchQuery || sort !== "recommended");
  const totalCatalogCount = categoryCounts.reduce((sum, row) => sum + row.count, 0);
  const catalogEmpty = totalCatalogCount === 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Digital Asset Shop</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Filter rigs, PSD backgrounds, horror scenes, and creator bundles.
          </p>
        </div>
        <form action="/store/shop" className="flex flex-wrap gap-2">
          <input
            type="search"
            name="q"
            aria-label="Search assets"
            defaultValue={searchQuery}
            placeholder="Search rigs, SKU, scenes..."
            className="rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
          />
          <Suspense fallback={null}>
            <ShopSortSelect value={sort} />
          </Suspense>
          {activeCategory && <input type="hidden" name="category" value={activeCategory} />}
          <button type="submit" className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)]">
            Search
          </button>
        </form>
      </div>

      {/* Horizontal swipe on mobile, wrap on desktop */}
      <div className="mt-6 flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
        <Link
          href={buildFilterHref({ q: searchQuery || undefined, sort })}
          className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium ${
            !activeCategory
              ? "border-[var(--border-creative)] bg-[var(--accent-creative-bg)] text-[var(--accent-creative-ink)]"
              : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          All
        </Link>
        {visibleCategories.map((cat) => (
          <Link
            key={cat}
            href={buildFilterHref({ category: cat, q: searchQuery || undefined, sort })}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium ${
              activeCategory === cat
                ? "border-[var(--border-creative)] bg-[var(--accent-creative-bg)] text-[var(--accent-creative-ink)]"
                : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {STORE_CATEGORY_LABELS[cat]} ({countMap.get(cat) ?? 0})
          </Link>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
        <span>
          Showing <strong className="text-[var(--text-primary)]">{assets.length}</strong> asset{assets.length === 1 ? "" : "s"}
          {searchQuery ? ` for "${searchQuery}"` : ""}
        </span>
        {hasFilters && (
          <Link href="/store/shop" className="font-semibold text-[var(--accent-tech-ink)] hover:underline">
            Clear all filters
          </Link>
        )}
      </div>

      {assets.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-muted)]">
          {catalogEmpty && !hasFilters ? (
            <p>New creator assets are on the way. Check back soon or browse voice artists and script writers in the meantime.</p>
          ) : (
            <p>
              No assets match your filters.{" "}
              <Link href="/store/shop" className="font-semibold text-[var(--accent-tech-ink)] underline">
                Reset filters
              </Link>
              .
            </p>
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {assets.map((asset) => (
            <StoreAssetCard key={asset.id} asset={asset} />
          ))}
        </div>
      )}
    </div>
  );
}
