"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, ShoppingBag, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useStoreCart } from "@/components/store/StoreCartProvider";

export function StoreHeader({
  promoCoupon,
}: {
  promoCoupon?: { code: string; description: string } | null;
}) {
  const { items, openCart } = useStoreCart();
  const [copied, setCopied] = useState(false);

  async function copyCoupon() {
    if (!promoCoupon) return;
    try {
      await navigator.clipboard.writeText(promoCoupon.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/95 backdrop-blur-md">
      {promoCoupon && (
        <div className="border-b border-[var(--border-subtle)] bg-[var(--accent-creative-bg)] px-4 py-1.5 text-center text-[11px] font-medium text-[var(--accent-creative-ink)]">
          <span>{promoCoupon.description || "Special Offer — use code:"} </span>
          <button
            type="button"
            onClick={copyCoupon}
            className="ml-1 inline-flex items-center gap-1 rounded border border-[var(--border-creative)] bg-[var(--bg-surface)] px-2 py-0.5 font-[var(--font-jetbrains-mono)] font-bold"
          >
            {promoCoupon.code}
            {copied ? <Check className="h-3 w-3" aria-hidden="true" /> : <Copy className="h-3 w-3" aria-hidden="true" />}
          </button>
        </div>
      )}

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <Link href="/store" className="inline-flex items-center gap-2 font-bold tracking-tight">
            <Sparkles className="h-5 w-5 text-[var(--accent-creative-ink)]" aria-hidden="true" />
            <span>
              Veyomint <span className="text-[var(--accent-tech-ink)]">Store</span>
            </span>
          </Link>
        </div>

        <nav aria-label="Store navigation" className="flex flex-wrap items-center gap-3 text-xs font-medium text-[var(--text-secondary)] sm:gap-5">
          <Link href="/store/shop" className="hover:text-[var(--text-primary)]">Shop</Link>
          <Link href="/store/voice-artists" className="hover:text-[var(--text-primary)]">Voice Artists</Link>
          <Link href="/store/script-writers" className="hover:text-[var(--text-primary)]">Script Writers</Link>
          <Link href="/store/services" className="hover:text-[var(--text-primary)]">Rate Card</Link>
          <Link href="/store/verify-license" className="hover:text-[var(--text-primary)]">Verify License</Link>
          <Link href="/store/account" className="hover:text-[var(--text-primary)]">My Downloads</Link>
          <a
            href="https://veyomint.com/academy"
            className="hidden items-center gap-1 text-[var(--accent-creative-ink)] hover:underline md:inline-flex"
          >
            Academy <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          <a
            href="https://veyomint.com/services/creative"
            className="hidden items-center gap-1 text-[var(--accent-tech-ink)] hover:underline md:inline-flex"
          >
            Studio <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={openCart}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-surface-hover)]"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[var(--accent-creative-ink)]" aria-hidden="true" />
            <span>Cart</span>
            <span className="rounded-full bg-[var(--accent-creative-bg)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent-creative-ink)]">
              {items.length}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

export function StoreFooter() {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-10 text-xs text-[var(--text-muted)]">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
        <div>
          <p className="font-semibold text-[var(--text-primary)]">Veyomint Creative Store</p>
          <p className="mt-1">Licensed 2D/3D animation rigs, PSD backgrounds, voice-over &amp; scripts for creators.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/store/verify-license" className="hover:text-[var(--text-primary)]">Verify License</Link>
          <Link href="/store/account" className="hover:text-[var(--text-primary)]">My Downloads</Link>
          <a href="https://veyomint.com/services/creative" className="hover:text-[var(--text-primary)]">Creative Studio</a>
          <a href="https://veyomint.com/academy" className="hover:text-[var(--text-primary)]">Academy</a>
          <a href="https://veyomint.com/contact" className="hover:text-[var(--text-primary)]">Support</a>
        </div>
      </div>
    </footer>
  );
}
