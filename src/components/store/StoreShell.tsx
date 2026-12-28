"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Copy, Menu, MessageSquare, ShoppingBag, X } from "lucide-react";
import { AccountMenu, type AccountMenuUser } from "@/components/account/AccountMenu";
import { STORE_MOBILE_NAV_GROUPS, StoreDesktopNav } from "@/components/store/StoreNavMenus";
import { useStoreCart } from "@/components/store/StoreCartProvider";

const STORE_ACCOUNT_LINKS = [
  { href: "/store/verify-license", label: "Verify license" },
  { href: "/store/account", label: "My store downloads" },
] as const;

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
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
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

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-1 px-2.5 py-2.5 sm:gap-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          title="Back to Veyomint.com"
          className="inline-flex min-w-0 shrink items-center gap-1.5 whitespace-nowrap rounded-lg py-1 text-xs font-bold tracking-tight sm:shrink-0 sm:gap-2.5 sm:text-base"
        >
          <Image
            src="/logo.png"
            alt="Veyomint"
            width={32}
            height={32}
            className="h-7 w-7 shrink-0 rounded-full object-contain sm:h-8 sm:w-8"
            priority
          />
          <span className="truncate">
            <span className="hidden min-[340px]:inline">Veyomint </span>
            <span className="text-[var(--accent-tech-ink)]">Store</span>
          </span>
        </Link>

        <StoreDesktopNav />

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {user ? (
            <AccountMenu user={user} extraLinks={[...STORE_ACCOUNT_LINKS]} />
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
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-2 text-xs font-semibold hover:bg-[var(--bg-surface-hover)] sm:gap-1.5 sm:px-3"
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
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav aria-label="Mobile store navigation" className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 md:hidden">
          {STORE_MOBILE_NAV_GROUPS.map((group, gi) => (
            <div key={group.heading} className={gi > 0 ? "mt-4 border-t border-[var(--border-subtle)] pt-3" : ""}>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">{group.heading}</p>
              <ul className="mt-1 space-y-1 text-sm font-medium">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block min-h-11 rounded-lg px-3 py-2.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
            <Link
              href="/store/verify-license"
              onClick={() => setMobileMenuOpen(false)}
              className="block min-h-11 rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
            >
              Verify license
            </Link>
          </div>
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
