import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { ArrowRight, CheckCircle2, FileText, Mic2, ShieldCheck } from "lucide-react";
import { getStoreCategoryCounts, listPublishedStoreAssets } from "@/modules/store/store.repo";
import { STORE_CATEGORY_LABELS } from "@/modules/store/store.schema";
import { StoreAssetCard } from "@/components/store/StoreAssetCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Veyomint Creative Store — Rigs, Backgrounds & Creator Assets",
  description:
    "Download commercial-ready 2D/3D animation rigs, PSD backgrounds, and creator packs from Veyomint Creative Store.",
  path: "/store",
});

export default async function StoreHomePage() {
  const [featuredAssets, categoryCounts] = await Promise.all([
    listPublishedStoreAssets({ featuredOnly: true, take: 8 }),
    getStoreCategoryCounts(),
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-14 sm:px-12">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-creative-bg)] px-3 py-1 text-xs font-semibold text-[var(--accent-creative-ink)]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Commercial License Included • Instant Download
        </p>
        <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">
          Production-ready 2D/3D rigs, backgrounds &amp; creator packs.
        </h1>
        <p className="mt-4 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">
          Built by the Veyomint Creative Studio team for YouTube storytellers, moral/horror animation channels, and indie studios.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/store/shop"
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-5 py-3 text-sm font-semibold text-[var(--text-inverse)] hover:opacity-90"
          >
            Browse All Assets <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/store/verify-license"
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-medium)] px-5 py-3 text-sm font-semibold hover:bg-[var(--bg-surface-hover)]"
          >
            Verify a License Key
          </Link>
        </div>
      </section>

      {categoryCounts.length > 0 && (
        <section>
          <h2 className="text-xl font-bold">Browse by Category</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categoryCounts.map((row) => (
              <Link
                key={row.category}
                href={`/store/shop?category=${row.category}`}
                className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 text-sm font-semibold hover:border-[var(--border-creative)]"
              >
                <span>{STORE_CATEGORY_LABELS[row.category]}</span>
                <span className="rounded-full bg-[var(--accent-tech-bg)] px-2.5 py-0.5 text-xs text-[var(--accent-tech-ink)]">
                  {row.count}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-bold">Featured Creator Assets</h2>
          <Link href="/store/shop" className="text-xs font-semibold text-[var(--accent-tech-ink)] hover:underline">
            View all →
          </Link>
        </div>
        {featuredAssets.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-muted)]">
            New creator assets and production packs are being added shortly. Check back soon!
          </p>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredAssets.map((asset) => (
              <StoreAssetCard key={asset.id} asset={asset} />
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        <Link href="/store/voice-artists" className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 hover:border-[var(--border-tech)]">
          <Mic2 className="h-6 w-6 text-[var(--accent-tech-ink)]" aria-hidden="true" />
          <h3 className="mt-3 text-lg font-bold">Voice Artists</h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">Listen to verified Hindi &amp; regional audio demos and book directly.</p>
        </Link>
        <Link href="/store/script-writers" className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 hover:border-[var(--border-creative)]">
          <FileText className="h-6 w-6 text-[var(--accent-creative-ink)]" aria-hidden="true" />
          <h3 className="mt-3 text-lg font-bold">Script Writers</h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">Preview A4 formatted story scripts for horror, moral, and kids channels.</p>
        </Link>
        <Link href="/services/creative#pricing" className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 hover:border-[var(--border-tech)]">
          <CheckCircle2 className="h-6 w-6 text-[var(--accent-tech-ink)]" aria-hidden="true" />
          <h3 className="mt-3 text-lg font-bold">Transparent Rate Card</h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">Clear starting tiers for 2D staging, character animation, thumbnails &amp; scripts.</p>
        </Link>
      </section>
    </div>
  );
}
