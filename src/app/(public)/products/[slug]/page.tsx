import type { Metadata } from "next";
import { OptimizedImage } from "@/components/shared/OptimizedImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ExternalLink, LifeBuoy, ShieldCheck } from "lucide-react";
import { getPublishedProductBySlug } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqPageJsonLd, buildSoftwareApplicationJsonLd } from "@/lib/seo/schema";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };
  return buildPageMetadata({
    title: product.seoTitle ?? product.name,
    description: product.metaDescription ?? product.shortDescription,
    path: `/products/${product.slug}`,
    canonicalUrl: product.canonicalUrl,
    ogImageUrl: product.ogImageUrl ?? product.iconUrl,
    noIndex: product.noIndex,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);
  if (!product) notFound();

  const faqSchema = buildFaqPageJsonLd(product.faqs);

  return (
    <main className="mx-auto max-w-7xl px-4 pt-8 pb-24 sm:px-6 lg:px-8">
      <JsonLd
        data={[
          buildSoftwareApplicationJsonLd({
            name: product.name,
            description: product.shortDescription,
            path: `/products/${product.slug}`,
            applicationCategory:
              product.category.toLowerCase() === "game"
                ? "GameApplication"
                : "UtilitiesApplication",
            imageUrl: product.iconUrl,
          }),
          ...(faqSchema ? [faqSchema] : []),
        ]}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Products", href: "/products" },
          { label: product.name },
        ]}
        className="mb-6"
      />
      <div className="flex flex-col justify-between gap-6 border-b border-[var(--border-subtle)] pb-8 md:flex-row md:items-center">
        <div className="flex items-start gap-5">
          <OptimizedImage
            src={product.iconUrl}
            alt={product.name}
            imageType="product-thumbnail"
            width={80}
            height={80}
            className="h-20 w-20 shrink-0 rounded-2xl object-cover"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-[var(--accent-creative-bg)] px-2.5 py-0.5 font-semibold uppercase text-[var(--accent-creative-ink)]">
                {product.productStatus}
              </span>
              {product.packageName && (
                <span className="font-[var(--font-jetbrains-mono)] text-[var(--text-muted)]">
                  {product.packageName}
                </span>
              )}
            </div>
            <h1 className="mt-2 text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-[var(--text-primary)]">{product.name}</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{product.tagline}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          {product.playStoreUrl && (
            <a
              href={product.playStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-5 text-sm font-semibold text-[var(--text-inverse)]"
            >
              Get on Google Play <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
          <Link
            href={`/products/${product.slug}/privacy`}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
          >
            <ShieldCheck className="h-4 w-4 text-[var(--accent-tech-ink)]" aria-hidden="true" />
            Privacy Policy
          </Link>
          <Link
            href={`/products/${product.slug}/support`}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
          >
            <LifeBuoy className="h-4 w-4 text-[var(--accent-creative-ink)]" aria-hidden="true" />
            Support
          </Link>
        </div>
      </div>

      <section className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">Overview</h2>
          <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
            {product.description}
          </p>

          <h2 className="mt-8 text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">Key Features</h2>
          <ul className="mt-4 space-y-2.5">
            {product.features.map((feature) => (
              <li key={feature} className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-creative-ink)]" aria-hidden="true" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5">
          {product.screenshots.length > 0 && (
            <div>
              <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">Screenshots</h2>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {product.screenshots.map((shot, idx) => (
                  <div
                    key={shot}
                    className="relative aspect-[9/16] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                  >
                    <OptimizedImage
                      src={shot}
                      alt={`${product.name} screenshot ${idx + 1}`}
                      imageType="product-thumbnail"
                      fill
                      sizes="(max-width: 768px) 50vw, 240px"
                      className="object-contain bg-[var(--bg-canvas)] p-1"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
