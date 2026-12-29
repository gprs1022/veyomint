"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Star } from "lucide-react";
import { StoreAssetCategory } from "@prisma/client";
import { formatMinorCurrency } from "@/modules/cms/cms.types";
import { STORE_CATEGORY_LABELS } from "@/modules/store/store.schema";
import { useStoreCart } from "@/components/store/StoreCartProvider";

export interface StoreAssetCardData {
  id: string;
  slug: string;
  sku: string;
  title: string;
  category: StoreAssetCategory;
  shortDesc: string;
  priceMinor: number;
  compareAtMinor?: number | null;
  currency: string;
  formatLabel: string;
  thumbnailUrl: string;
  badgeText?: string | null;
  ratingAvg: number;
  reviewCount: number;
}

const SHEET_CATEGORIES = new Set<StoreAssetCategory>([
  StoreAssetCategory.CHARACTER_RIG,
  StoreAssetCategory.BUNDLE,
  StoreAssetCategory.ANIMATION_ASSET,
]);

export function StoreAssetCard({ asset }: { asset: StoreAssetCardData }) {
  const { addItem } = useStoreCart();
  const isCharacterSheet = SHEET_CATEGORIES.has(asset.category);
  const discountPct =
    asset.compareAtMinor && asset.compareAtMinor > asset.priceMinor
      ? Math.round(((asset.compareAtMinor - asset.priceMinor) / asset.compareAtMinor) * 100)
      : 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition hover:border-[var(--border-creative)]">
      <Link
        href={`/store/shop/${asset.slug}`}
        className={`relative block aspect-video w-full overflow-hidden ${
          isCharacterSheet ? "bg-slate-900/90 p-2" : "bg-[var(--bg-canvas)]"
        }`}
      >
        <Image
          src={asset.thumbnailUrl}
          alt={asset.title}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          unoptimized={asset.thumbnailUrl.startsWith("http") || asset.thumbnailUrl.startsWith("/api/media/")}
          className={`transition duration-300 group-hover:scale-105 ${
            isCharacterSheet ? "object-contain p-1" : "object-cover"
          }`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/5 opacity-35"
        >
          <span className="-rotate-12 select-none text-xs font-black uppercase tracking-[0.28em] text-white/80">
            Veyomint
          </span>
        </div>
        {discountPct > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-[var(--accent-creative)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--text-inverse)]">
            -{discountPct}%
          </span>
        )}
        {asset.badgeText && (
          <span className="absolute right-3 top-3 rounded-full bg-[var(--bg-elevated)]/90 px-2.5 py-0.5 text-[10px] font-semibold text-[var(--accent-tech-ink)]">
            {asset.badgeText}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
          <span>{STORE_CATEGORY_LABELS[asset.category]}</span>
          <span>{asset.formatLabel}</span>
        </div>
        <Link href={`/store/shop/${asset.slug}`} className="mt-1.5 text-base font-bold hover:text-[var(--accent-creative-ink)]">
          {asset.title}
        </Link>
        <p className="mt-1 line-clamp-2 flex-1 text-xs text-[var(--text-secondary)]">
          {asset.shortDesc}
        </p>

        {asset.reviewCount > 0 && (
          <div className="mt-2 flex items-center gap-1 text-[11px] text-amber-500">
            <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span className="font-semibold">{asset.ratingAvg.toFixed(1)}</span>
            <span className="text-[var(--text-muted)]">({asset.reviewCount})</span>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
          <div className="flex items-baseline gap-2">
            <span className="font-[var(--font-jetbrains-mono)] text-base font-bold">
              {formatMinorCurrency(asset.priceMinor, asset.currency)}
            </span>
            {asset.compareAtMinor && asset.compareAtMinor > asset.priceMinor && (
              <span className="text-xs text-[var(--text-muted)] line-through">
                {formatMinorCurrency(asset.compareAtMinor, asset.currency)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() =>
              addItem({
                id: asset.id,
                slug: asset.slug,
                sku: asset.sku,
                title: asset.title,
                priceMinor: asset.priceMinor,
                compareAtMinor: asset.compareAtMinor,
                currency: asset.currency,
                formatLabel: asset.formatLabel,
                thumbnailUrl: asset.thumbnailUrl,
              })
            }
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--accent-creative)] px-3 py-1.5 text-xs font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
