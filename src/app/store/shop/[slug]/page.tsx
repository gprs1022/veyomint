import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import { getPublishedStoreAssetBySlug } from "@/modules/store/store.repo";
import { STORE_CATEGORY_LABELS } from "@/modules/store/store.schema";
import { formatMinorCurrency } from "@/modules/cms/cms.types";
import { MarkdownContent } from "@/components/cms/MarkdownContent";
import { AddToCartButton } from "@/components/store/AddToCartButton";

export const dynamic = "force-dynamic";

export default async function StoreAssetDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const asset = await getPublishedStoreAssetBySlug(slug);
  if (!asset) notFound();

  const discountPct =
    asset.compareAtMinor && asset.compareAtMinor > asset.priceMinor
      ? Math.round(((asset.compareAtMinor - asset.priceMinor) / asset.compareAtMinor) * 100)
      : 0;

  const isCharacterSheet =
    asset.category === "CHARACTER_RIG" ||
    asset.category === "BUNDLE" ||
    asset.category === "ANIMATION_ASSET";

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <Link href="/store/shop" className="text-xs font-semibold text-[var(--accent-tech-ink)] hover:underline">
        ← Back to Shop
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className={`relative aspect-video w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] ${isCharacterSheet ? "bg-slate-900/90" : "bg-[var(--bg-surface)]"}`}>
            <Image
              src={asset.thumbnailUrl}
              alt={asset.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 680px"
              unoptimized={asset.thumbnailUrl.startsWith("http") || asset.thumbnailUrl.startsWith("/api/media/")}
              className={isCharacterSheet ? "object-contain p-3" : "object-cover"}
            />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/10 opacity-35">
              <span className="-rotate-12 text-lg font-black uppercase tracking-[0.35em] text-white/80">Veyomint</span>
            </div>
          </div>

          <section className="mt-8">
            <MarkdownContent markdown={asset.descriptionMd} />
          </section>

          <section className="mt-8 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-xs">
            <div className="flex items-center gap-2 font-bold text-[var(--text-primary)]">
              <AlertTriangle className="h-4 w-4 text-amber-500" aria-hidden="true" />
              Copyright &amp; License Notice (EN + HI)
            </div>
            <p className="mt-2 text-[var(--text-secondary)]">
              Use freely inside your own YouTube, client, or studio videos. Reselling, redistributing, or re-uploading source files is strictly prohibited.
            </p>
            <p className="mt-1.5 text-[var(--text-secondary)]">
              Aap in assets ko apne YouTube videos aur client projects me use kar sakte hain. Source files ko resell, share, ya re-upload karna mana hai.
            </p>
          </section>
        </div>

        <aside className="lg:col-span-5">
          <div className="sticky top-28 rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-surface)] p-6">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-[var(--accent-tech-bg)] px-2.5 py-0.5 font-semibold text-[var(--accent-tech-ink)]">
                {STORE_CATEGORY_LABELS[asset.category]}
              </span>
              <span className="font-[var(--font-jetbrains-mono)] text-[var(--text-muted)]">SKU: {asset.sku}</span>
            </div>

            <h1 className="mt-3 text-2xl font-bold">{asset.title}</h1>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">{asset.shortDesc}</p>

            <div className="mt-5 flex items-baseline gap-3">
              <span className="font-[var(--font-jetbrains-mono)] text-3xl font-bold">
                {formatMinorCurrency(asset.priceMinor, asset.currency)}
              </span>
              {asset.compareAtMinor && asset.compareAtMinor > asset.priceMinor && (
                <>
                  <span className="text-sm text-[var(--text-muted)] line-through">
                    {formatMinorCurrency(asset.compareAtMinor, asset.currency)}
                  </span>
                  <span className="rounded-full bg-[var(--accent-creative-bg)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent-creative-ink)]">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-4 text-xs">
              <div>
                <dt className="text-[var(--text-muted)]">Format</dt>
                <dd className="font-semibold">{asset.formatLabel}</dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">Quality</dt>
                <dd className="font-semibold">{asset.qualityLabel}</dd>
              </div>
              {asset.fileSizeLabel && (
                <div>
                  <dt className="text-[var(--text-muted)]">File Size</dt>
                  <dd className="font-semibold">{asset.fileSizeLabel}</dd>
                </div>
              )}
              <div>
                <dt className="text-[var(--text-muted)]">Downloads</dt>
                <dd className="font-semibold">Up to {asset.maxDownloads}× / license</dd>
              </div>
            </dl>

            <div className="mt-6">
              <AddToCartButton
                asset={{
                  id: asset.id,
                  slug: asset.slug,
                  sku: asset.sku,
                  title: asset.title,
                  priceMinor: asset.priceMinor,
                  compareAtMinor: asset.compareAtMinor,
                  currency: asset.currency,
                  formatLabel: asset.formatLabel,
                  thumbnailUrl: asset.thumbnailUrl,
                }}
              />
            </div>

            <ul className="mt-6 space-y-2 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-secondary)]">
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[var(--accent-creative-ink)]" aria-hidden="true" /> Instant commercial license key (<code className="font-mono text-[11px]">XXXX-XXXX-XXXX-XXXX</code>)</li>
              <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[var(--accent-tech-ink)]" aria-hidden="true" /> Public YouTube copyright claim verification support</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
