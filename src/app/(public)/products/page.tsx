import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPublishedProducts } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

export const metadata: Metadata = buildPageMetadata({
  title: "Products — Mobile Apps & Games",
  description:
    "Explore live mobile apps, privacy-first utilities, and family-friendly games developed and published by Veyomint.",
  path: "/products",
});

const PRODUCT_FILTERS = [
  { key: "all", label: "All Products" },
  { key: "game", label: "Games" },
  { key: "utility", label: "Utilities" },
];

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const activeCategory = params.category ?? "all";
  const products = await getPublishedProducts(activeCategory);

  return (
    <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Products" }]} className="mb-6" />
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
          Owned Software &amp; Apps
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Veyomint Products</h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          Privacy-first utilities and family-friendly mobile games live on Google Play.
        </p>
      </div>

      <nav aria-label="Product categories" className="mt-8 flex flex-wrap gap-2">
        {PRODUCT_FILTERS.map((filter) => {
          const isActive = activeCategory === filter.key;
          return (
            <Link
              key={filter.key}
              href={filter.key === "all" ? "/products" : `/products?category=${filter.key}`}
              className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                isActive
                  ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-200"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
              }`}
            >
              {filter.label}
            </Link>
          );
        })}
      </nav>

      {products.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
          <p className="text-sm text-[var(--text-secondary)]">
            No published products found in this category.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
            >
              <div>
                <div className="flex items-start gap-4">
                  <Image
                    src={product.iconUrl}
                    alt={product.name}
                    width={64}
                    height={64}
                    className="h-16 w-16 shrink-0 rounded-2xl object-cover"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 font-semibold uppercase text-emerald-300">
                        {product.productStatus}
                      </span>
                      {product.platforms.map((platform) => (
                        <span
                          key={platform}
                          className="rounded-full border border-[var(--border-subtle)] px-2 py-0.5 uppercase text-[var(--text-muted)]"
                        >
                          {platform}
                        </span>
                      ))}
                    </div>
                    <h2 className="mt-2 text-xl font-bold">{product.name}</h2>
                    <p className="text-xs text-[var(--text-muted)]">{product.tagline}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-[var(--text-secondary)]">
                  {product.shortDescription}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4 text-xs">
                <div className="flex gap-4 text-[var(--text-muted)]">
                  <Link href={`/products/${product.slug}/privacy`} className="hover:text-[var(--text-primary)]">
                    Privacy Policy
                  </Link>
                  <Link href={`/products/${product.slug}/support`} className="hover:text-[var(--text-primary)]">
                    Support
                  </Link>
                </div>
                <Link
                  href={`/products/${product.slug}`}
                  className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 font-semibold text-[var(--text-inverse)]"
                >
                  View Product
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
