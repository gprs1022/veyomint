"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Copy, ExternalLink, Menu, MessageSquare, ShoppingBag, X } from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { AccountMenu, type AccountMenuUser } from "@/components/account/AccountMenu";
import { useStoreCart } from "@/components/store/StoreCartProvider";

const STORE_LINKS = [
  { href: "/store/shop", label: "Shop" },
  { href: "/store/voice-artists", label: "Voice Artists" },
  { href: "/store/script-writers", label: "Script Writers" },
  { href: "/store/services", label: "Rate Card" },
  { href: "/store/verify-license", label: "Verify License" },
  { href: "/store/account", label: "My Downloads" },
];

export function StoreHeader({
  promoCoupon,
  user,
}: {
  promoCoupon?: { code: string; description: string } | null;
  user: AccountMenuUser | null;
}) {
  const { items, openCart } = useStoreCart();
  const [copied, setCopied] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function copyCoupon() {
    if (!promoCoupon) return;
    try {
      await navigator.clipboard.writeText(promoCoupon.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/95 backdrop-blur-md">
      {promoCoupon && (
        <div className="border-b border-[var(--border-subtle)] bg-[var(--accent-creative-bg)] px-3 py-1.5 text-center text-[11px] font-medium text-[var(--accent-creative-ink)]">
          <span className="hidden sm:inline">{promoCoupon.description || "Special Offer — use code:"} </span>
          <span className="sm:hidden">Promo code: </span>
          <button
            type="button"
            onClick={copyCoupon}
            aria-label={`Copy coupon code ${promoCoupon.code}`}
            className="ml-1 inline-flex items-center gap-1 rounded border border-[var(--border-creative)] bg-[var(--bg-surface)] px-2 py-0.5 font-[var(--font-jetbrains-mono)] font-bold"
          >
            {promoCoupon.code}
            {copied ? (
              <>
                <Check className="h-3 w-3" aria-hidden="true" />
                <span>Copied!</span>
              </>
            ) : (
              <Copy className="h-3 w-3" aria-hidden="true" />
            )}
          </button>
        </div>
      )}

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          title="Back to Veyomint.com"
          className="inline-flex shrink-0 items-center gap-2.5 rounded-lg py-1 text-sm font-bold tracking-tight sm:text-base"
        >
          <Image
            src="/logo.png"
            alt="Veyomint"
            width={32}
            height={32}
            className="h-8 w-8 rounded-full object-contain"
            priority
          />
          <span>
            Veyomint <span className="text-[var(--accent-tech-ink)]">Store</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Store navigation" className="hidden items-center gap-5 text-xs font-medium text-[var(--text-secondary)] md:flex">
          {STORE_LINKS.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-[var(--text-primary)]">
              {item.label}
            </Link>
          ))}
          <Link
            href="/"
            prefetch={false}
            className="inline-flex items-center gap-1 text-[var(--text-primary)] hover:underline"
          >
            Veyomint.com
            <ExternalLink className="h-3 w-3 opacity-60" aria-hidden="true" />
          </Link>
          <Link href="/academy" prefetch={false} className="text-[var(--accent-creative-ink)] hover:underline">
            Academy
          </Link>
          <Link href="/services/creative" prefetch={false} className="text-[var(--accent-tech-ink)] hover:underline">
            Studio
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {user ? (
            <AccountMenu user={user} />
          ) : (
            <Link
              href="/login?callbackUrl=%2Fstore%2Fcheckout"
              className="hidden rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold sm:inline-flex"
            >
              Sign in
            </Link>
          )}
          <button
            type="button"
            onClick={openCart}
            aria-label={`Open cart (${items.length} items)`}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-3 text-xs font-semibold hover:bg-[var(--bg-surface-hover)]"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[var(--accent-creative-ink)]" aria-hidden="true" />
            <span className="hidden sm:inline">Cart</span>
            <span className="rounded-full bg-[var(--accent-creative-bg)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent-creative-ink)]">
              {items.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? "Close store menu" : "Open store menu"}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav aria-label="Mobile store navigation" className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 md:hidden">
          <ul className="space-y-1 text-sm font-medium">
            {STORE_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/"
                prefetch={false}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
              >
                Veyomint.com (main site)
              </Link>
            </li>
            <li className="border-t border-[var(--border-subtle)] pt-2">
              <Link
                href="/academy"
                prefetch={false}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-[var(--accent-creative-ink)] hover:bg-[var(--bg-surface-hover)]"
              >
                Veyomint Academy
              </Link>
            </li>
            <li>
              <Link
                href="/services/creative"
                prefetch={false}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-[var(--accent-tech-ink)] hover:bg-[var(--bg-surface-hover)]"
              >
                Creative Studio
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

export function StoreFooter() {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-10 text-xs text-[var(--text-muted)]">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
        <div className="space-y-1.5">
          <p className="text-sm font-semibold text-[var(--text-primary)]">Veyomint Creative Store</p>
          <p>Licensed 2D/3D animation rigs, PSD backgrounds, voice-over &amp; scripts for creators.</p>
          <p className="inline-flex items-center gap-1.5 pt-1 text-[var(--text-secondary)]">
            <MessageSquare className="h-3.5 w-3.5 text-[var(--accent-creative-ink)]" aria-hidden="true" />
            Store &amp; Creator Studio:{" "}
            <a
              href="https://wa.me/918815828455"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--accent-creative-ink)] hover:underline"
            >
              +91 88158 28455
            </a>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/store/verify-license" className="hover:text-[var(--text-primary)]">Verify License</Link>
          <Link href="/store/account" className="hover:text-[var(--text-primary)]">My Downloads</Link>
          <Link href="/store/voice-artists/apply" className="hover:text-[var(--text-primary)]">Join as Voice Artist</Link>
          <Link href="/store/script-writers/apply" className="hover:text-[var(--text-primary)]">Join as Writer</Link>
          <Link href="/services/creative" prefetch={false} className="hover:text-[var(--text-primary)]">Creative Studio</Link>
          <Link href="/academy" prefetch={false} className="hover:text-[var(--text-primary)]">Academy</Link>
          <Link href="/contact?studio=creative" prefetch={false} className="hover:text-[var(--text-primary)]">Support</Link>
        </div>
      </div>
    </footer>
  );
}
