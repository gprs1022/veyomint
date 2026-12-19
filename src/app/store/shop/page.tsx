import Link from "next/link";
import { StoreAssetCategory } from "@prisma/client";
import { listPublishedStoreAssets } from "@/modules/store/store.repo";
import { STORE_CATEGORY_LABELS } from "@/modules/store/store.schema";
import { StoreAssetCard } from "@/components/store/StoreAssetCard";

export const dynamic = "force-dynamic";

const ALL_CATEGORIES = Object.keys(STORE_CATEGORY_LABELS) as StoreAssetCategory[];

export default async function StoreShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; sort?: string }>;
}) {
  const params = await searchParams;
  const activeCategory = ALL_CATEGORIES.includes(params.category as StoreAssetCategory)
    ? (params.category as StoreAssetCategory)
    : undefined;
  const sort =
    params.sort === "latest" ||
    params.sort === "price-asc" ||
    params.sort === "price-desc" ||
    params.sort === "rating"
      ? params.sort
      : "recommended";

  const assets = await listPublishedStoreAssets({
    category: activeCategory,
    search: params.q,
    sort,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Digital Asset Shop</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Filter rigs, PSD backgrounds, horror scenes, and creator bundles.
          </p>
        </div>
        <form className="flex flex-wrap gap-2">
          <input
            type="search"
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Search rigs, SKU, scenes..."
            className="rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
          />
          <select
            name="sort"
            defaultValue={sort}
            className="rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
          >
            <option value="recommended">Recommended</option>
            <option value="latest">Latest</option>
            <option value="rating">Top Rated</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="price-desc">Price: High → Low</option>
          </select>
          {activeCategory && <input type="hidden" name="category" value={activeCategory} />}
          <button type="submit" className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)]">
            Apply
          </button>
        </form>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/store/shop"
          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${
            !activeCategory
              ? "border-[var(--border-creative)] bg-[var(--accent-creative-bg)] text-[var(--accent-creative-ink)]"
              : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          All
        </Link>
        {ALL_CATEGORIES.map((cat) => (
          <Link
            key={cat}
            href={`/store/shop?category=${cat}`}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${
              activeCategory === cat
                ? "border-[var(--border-creative)] bg-[var(--accent-creative-bg)] text-[var(--accent-creative-ink)]"
                : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {STORE_CATEGORY_LABELS[cat]}
          </Link>
        ))}
      </div>

      {assets.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-muted)]">
          No assets match your filter. <Link href="/store/shop" className="text-[var(--accent-tech-ink)] underline">Reset filters</Link>.
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {assets.map((asset) => (
            <StoreAssetCard key={asset.id} asset={asset} />
          ))}
        </div>
      )}
    </div>
  );
}
