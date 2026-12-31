import { OptimizedImage } from "@/components/shared/OptimizedImage";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { pickBuiltByProducts, type BuiltByProductRow } from "@/modules/technology/technology-products";

export function BuiltByVeyomintStrip({ products }: { products: BuiltByProductRow[] }) {
  const rows = pickBuiltByProducts(products);
  if (rows.length === 0) return null;

  return (
    <section
      aria-labelledby="built-by-veyomint-heading"
      className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-10 sm:py-12"
    >
      <p
        id="built-by-veyomint-heading"
        className="text-center font-[var(--font-jetbrains-mono)] text-[10px] tracking-wider text-[var(--text-muted)] uppercase"
      >
        Built by Veyomint
      </p>
      <ul className="mt-8 flex flex-wrap items-stretch justify-center gap-4">
        {rows.map((product) => (
          <li key={product.slug} className="min-w-[14rem] max-w-xs flex-1">
            <Link
              href={`/products/${product.slug}`}
              className="group flex min-h-11 h-full items-center gap-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--border-medium)]"
            >
              <OptimizedImage
                src={product.iconUrl}
                alt=""
                imageType="product-thumbnail"
                width={48}
                height={48}
                className="h-12 w-12 shrink-0 rounded-xl object-cover"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-[var(--text-primary)]">{product.name}</span>
                <span className="mt-1 block line-clamp-2 text-xs text-[var(--text-secondary)]">{product.tagline}</span>
              </span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-creative-ink)]"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}