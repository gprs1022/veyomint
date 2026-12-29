import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { CheckCircle2, FileText, Mic2 } from "lucide-react";
import { getStoreCategoryCounts, listPublishedStoreAssets } from "@/modules/store/store.repo";
import { StoreAssetCard } from "@/components/store/StoreAssetCard";
import { StoreCategoryBrowseSection } from "@/components/store/StoreCategoryBrowseSection";
import { StoreLandingHero } from "@/components/store/StoreLandingHero";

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
    <>
      <StoreLandingHero />
      <div className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
      <StoreCategoryBrowseSection rows={categoryCounts} />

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
    </>
  );
}
