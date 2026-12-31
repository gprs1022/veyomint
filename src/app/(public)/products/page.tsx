import type { Metadata } from "next";
import { OptimizedImage } from "@/components/shared/OptimizedImage";
import Link from "next/link";
import { getPublishedProducts } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { CardArrow } from "@/components/home/SectionHeading";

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
    <main className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <PageHeader
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Products" }]}
        label="Owned software & apps"
        title={
          <>
            Apps we build
            <span className="block text-[var(--text-secondary)]">and run ourselves.</span>
          </>
        }
        lead="Privacy-first utilities and family-friendly mobile games, live on Google Play."
      >
        <nav aria-label="Product categories" className="flex flex-wrap gap-2">
          {PRODUCT_FILTERS.map((filter) => (
            <Link
              key={filter.key}
              href={filter.key === "all" ? "/products" : `/products?category=${filter.key}`}
              aria-current={activeCategory === filter.key ? "page" : undefined}
              className="filter-chip"
            >
              {filter.label}
            </Link>
          ))}
        </nav>
      </PageHeader>

      {products.length === 0 ? (
        <p className="border-t border-[var(--border-subtle)] py-16 text-center text-[var(--text-secondary)]">
          No published products in this category yet.
        </p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {products.map((product) => {
            const cover = product.featureGraphic ?? product.screenshots.at(-1) ?? product.screenshots[0];
            return (
              <article
                key={product.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--border-medium)]"
              >
                <div className="relative aspect-[2/1] overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                  {cover ? (
                    <OptimizedImage
                      src={cover}
                      alt={`${product.name} preview`}
                      imageType="product-thumbnail"
                      fill
                      sizes="(max-width: 768px) 100vw, 640px"
                      className={`transition-transform duration-700 group-hover:scale-[1.03] ${
                        product.featureGraphic ? "object-cover" : "object-contain p-3"
                      }`}
                    />
                  ) : (
                    <div className="division-card__media h-full w-full" />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <div className="flex items-start gap-4">
                    <OptimizedImage
                      src={product.iconUrl}
                      alt={`${product.name} preview`}
                      imageType="product-thumbnail"
                      width={56}
                      height={56}
                      className="relative -mt-14 h-14 w-14 shrink-0 rounded-2xl border-4 border-[var(--bg-surface)] object-cover sm:-mt-16"
                    />
                    <div className="flex flex-wrap items-center gap-2 font-[var(--font-jetbrains-mono)] text-[11px] tracking-wider text-[var(--text-muted)] uppercase">
                      <span className="inline-flex items-center gap-1.5 text-[var(--accent-creative-ink)]">
                        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent-creative)]" />
                        {product.productStatus}
                      </span>
                      {product.platforms.map((platform) => (
                        <span key={platform}>· {platform}</span>
                      ))}
                    </div>
                  </div>
                  <h2 className="mt-4 text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                    <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0">
                      {product.name}
                    </Link>
                  </h2>
                  {product.tagline && (
                    <p className="mt-1 text-sm text-[var(--text-muted)]">{product.tagline}</p>
                  )}
                  <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
                    {product.shortDescription}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-3 pt-8 text-sm">
                    <div className="relative z-10 flex gap-5 text-[var(--text-muted)]">
                      <Link href={`/products/${product.slug}/privacy`} className="hover:text-[var(--text-primary)]">
                        Privacy
                      </Link>
                      <Link href={`/products/${product.slug}/support`} className="hover:text-[var(--text-primary)]">
                        Support
                      </Link>
                    </div>
                    <CardArrow>
                      <ArrowUpRight className="h-4 w-4" />
                    </CardArrow>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
