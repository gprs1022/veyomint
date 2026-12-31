"use client";

import React, { useState } from "react";
import { OptimizedImage } from "@/components/shared/OptimizedImage";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Clapperboard, ExternalLink, Film, Smartphone } from "lucide-react";

export interface HomepageProductItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  shortDescription: string;
  productStatus: string;
  category: string;
  platforms: string[];
  iconUrl: string;
  featureGraphic: string | null;
  screenshots: string[];
  playStoreUrl: string | null;
  version: string | null;
}

export interface HomepageCreativeProject {
  id: string;
  slug: string;
  title: string;
  headline: string;
  coverImageUrl: string;
  attribution: string;
  year: string;
  technologies: string[];
  creativeDiscipline?: string;
  durationLabel?: string;
  frameRate?: string;
}

export function ProductDeviceShowcase({ products }: { products: HomepageProductItem[] }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = products[selectedIdx] ?? products[0];
  if (!current) return null;

  const deviceScreen = current.screenshots[0] ?? current.featureGraphic ?? current.iconUrl;

  return (
    <div className="grid items-center gap-10 lg:grid-cols-12">
      {/* Left Interactive Product Selector */}
      <div className="min-w-0 space-y-3 lg:col-span-6">
        {products.slice(0, 4).map((product, idx) => {
          const active = idx === selectedIdx;
          return (
            <button
              key={product.id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              aria-pressed={active}
              className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition ${
                active
                  ? "border-[var(--border-tech)] bg-[var(--accent-tech-bg)] shadow-md"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-medium)] hover:bg-[var(--bg-surface-hover)]"
              }`}
            >
              <OptimizedImage
                src={product.iconUrl}
                alt={product.name}
                imageType="product-thumbnail"
                width={52}
                height={52}
                className="h-13 w-13 shrink-0 rounded-xl border border-[var(--border-subtle)] object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="truncate text-base font-bold text-[var(--text-primary)]">
                    {product.name}
                  </h3>
                  <span className="rounded-full bg-[var(--bg-canvas)] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[var(--accent-creative-ink)]">
                    {product.productStatus}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                  {product.shortDescription}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                  <span>{product.platforms.join(" • ")}</span>
                  {product.version && <span>• v{product.version}</span>}
                </div>
              </div>
            </button>
          );
        })}

        <div className="pt-2">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-tech-ink)] hover:underline"
          >
            Explore all live products &amp; privacy docs
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Right Hardware Device Mockup Frame */}
      <div className="hidden lg:col-span-6 lg:block">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="relative overflow-hidden rounded-3xl border border-[var(--border-medium)] bg-[var(--bg-surface)] p-6 sm:p-8"
          >
            <div className="grid items-center gap-6 sm:grid-cols-[210px_1fr]">
              {/* Phone Bezel Mockup */}
              <div className="mx-auto w-[200px] overflow-hidden rounded-[2rem] border-4 border-[var(--border-medium)] bg-[var(--bg-code)] p-2">
                <div className="mx-auto mb-2 h-1.5 w-14 rounded-full bg-white/20" />
                <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[1.4rem] bg-black">
                  <OptimizedImage
                    src={deviceScreen}
                    alt={`${current.name} live app preview`}
                    imageType="product-thumbnail"
                    fill
                    sizes="200px"
                    className="object-cover"
                  />
                </div>
              </div>

              {/* Product Details */}
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[var(--accent-tech-ink)]">
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  {current.category}
                </span>
                <h4 className="mt-2 text-2xl font-bold text-[var(--text-primary)]">{current.name}</h4>
                <p className="mt-1.5 text-sm font-medium text-[var(--accent-creative-ink)]">
                  {current.tagline}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {current.shortDescription}
                </p>

                <div className="mt-6 flex flex-wrap gap-2.5">
                  <Link
                    href={`/products/${current.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
                  >
                    Product Details <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  {current.playStoreUrl && (
                    <a
                      href={current.playStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
                    >
                      Google Play <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function CreativeShowreelSpotlight({
  productions,
}: {
  productions: HomepageCreativeProject[];
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const active = productions[selectedIdx] ?? productions[0];
  if (!active) return null;

  return (
    <div className="space-y-6">
      {/* Main Cinematic Production Frame */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          className="grid overflow-hidden rounded-3xl border border-[var(--border-creative)] bg-[var(--bg-surface)] lg:grid-cols-12"
        >
          <div className="relative aspect-video bg-black lg:col-span-7 lg:aspect-auto lg:min-h-[380px]">
            <OptimizedImage
              src={active.coverImageUrl}
              alt={active.title}
              imageType="portfolio"
              fill
              sizes="(max-width: 1024px) 100vw, 720px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-2 text-xs">
              {active.creativeDiscipline && (
                <span className="rounded-full bg-[var(--accent-creative)] px-3 py-1 font-bold text-[var(--text-inverse)]">
                  {active.creativeDiscipline}
                </span>
              )}
              {active.frameRate && (
                <span className="rounded-full bg-black/70 px-3 py-1 font-semibold text-white">
                  {active.frameRate}
                </span>
              )}
              {active.durationLabel && (
                <span className="rounded-full bg-black/70 px-3 py-1 font-semibold text-white">
                  {active.durationLabel}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[var(--accent-creative-ink)] uppercase">
                <Clapperboard className="h-3.5 w-3.5" aria-hidden="true" />
                {active.attribution}
              </span>
              <h3 className="mt-3 text-2xl font-bold leading-snug text-[var(--text-primary)]">
                {active.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                {active.headline}
              </p>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {active.technologies.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--text-muted)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[var(--border-subtle)] pt-5">
              <Link
                href={`/portfolio/${active.slug}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-creative)] px-5 py-2.5 text-xs font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
              >
                <Film className="h-3.5 w-3.5" aria-hidden="true" />
                Watch &amp; View Storyboard
              </Link>
              <Link
                href="/services/creative"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-tech-ink)] hover:underline"
              >
                Creator Studio Showcase →
              </Link>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Filmstrip Selector Thumbnails */}
      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-6">
        {productions.slice(0, 6).map((item, idx) => {
          const isSelected = idx === selectedIdx;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              aria-pressed={isSelected}
              className={`group w-40 shrink-0 snap-start overflow-hidden rounded-xl border text-left transition sm:w-auto ${
                isSelected
                  ? "border-[var(--border-creative)] bg-[var(--accent-creative-bg)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-medium)]"
              }`}
            >
              <div className="relative aspect-video w-full bg-black">
                <OptimizedImage
                  src={item.coverImageUrl}
                  alt={item.title}
                  imageType="portfolio"
                  fill
                  sizes="220px"
                  className="object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-2.5">
                <p className="line-clamp-1 text-xs font-bold text-[var(--text-primary)]">
                  {item.title}
                </p>
                <p className="mt-0.5 truncate text-[10px] text-[var(--text-muted)]">
                  {item.creativeDiscipline ?? item.year}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
