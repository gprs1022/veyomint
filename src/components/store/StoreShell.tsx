"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Copy, Menu, ShoppingBag, X } from "lucide-react";
import { RollingText } from "@/components/motion/RollingText";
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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    <header
      className={`site-header sticky top-0 z-40 border-b transition-[border-color,background-color] duration-300 ${
        scrolled || mobileMenuOpen ? "border-[var(--border-subtle)]" : "border-transparent"
      }`}
    >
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

      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/store"
          className="flex min-w-0 shrink-0 items-center gap-2.5 rounded-lg py-1 pr-2 text-lg font-semibold tracking-[-0.01em] text-[var(--text-primary)]"
        >
          <Image
            src="/logo.png"
            alt="Veyomint logo"
            width={34}
            height={34}
            className="h-8 w-8 shrink-0 rounded-full object-contain"
            priority
          />
          <span className="truncate">
            Veyomint <span className="font-medium text-[var(--text-secondary)]">Store</span>
          </span>
        </Link>

        <StoreDesktopNav />

        <div className="flex shrink-0 items-center gap-2">
          {!user ? (
            <Link
              href="/login?callbackUrl=%2Fstore%2Fcheckout"
              className="hidden h-9 items-center whitespace-nowrap rounded-lg px-3 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] sm:inline-flex"
            >
              Sign In
            </Link>
          ) : null}
          <Link
            href="/contact?studio=creative"
            className="group hidden h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)] xl:inline-flex"
          >
            <RollingText>Start a Project</RollingText>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
          <button
            type="button"
            onClick={openCart}
            aria-label={`Open cart (${items.length} items)`}
            className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle)]"
          >
            <ShoppingBag className="h-4 w-4 text-[var(--accent-creative-ink)]" aria-hidden="true" />
            {items.length > 0 ? (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent-creative)] px-0.5 text-[9px] font-bold text-[var(--text-inverse)]">
                {items.length > 9 ? "9+" : items.length}
              </span>
            ) : null}
          </button>
          {user ? <AccountMenu user={user} extraLinks={[...STORE_ACCOUNT_LINKS]} emphasis="header" /> : null}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? "Close store menu" : "Open store menu"}
            aria-expanded={mobileMenuOpen}
            className="ml-1 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] xl:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile store navigation"
          className="nav-pop fixed inset-x-0 top-[73px] z-50 max-h-[calc(100dvh-73px)] overflow-y-auto border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-4 xl:hidden"
        >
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
