"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown } from "lucide-react";

type NavItem = { href: string; label: string; description?: string };

const SHOP_MENU: NavItem[] = [
  { href: "/store/shop", label: "All assets", description: "Browse the full catalog" },
  { href: "/store/shop?category=CHARACTER_RIG", label: "Character rigs", description: "2D/3D rigs for animation" },
  { href: "/store/shop?category=PSD_BACKGROUND", label: "PSD backgrounds", description: "Layered scene art" },
  { href: "/store/shop?category=HORROR_BG", label: "Horror & story scenes", description: "Mood scenes for creators" },
];

const HIRE_MENU: NavItem[] = [
  { href: "/store/creators", label: "View all creators", description: "Verified voice, writing & hire roles" },
  { href: "/store/voice-artists", label: "Voice artists", description: "Verified Hindi & English voices" },
  { href: "/store/script-writers", label: "Script writers", description: "Shorts & episode scripts" },
  {
    href: "/contact?studio=creative&inquiryType=hire",
    label: "Animators & designers",
    description: "Animation, BG, character & edit requests",
  },
  { href: "/services/creative#pricing", label: "Studio packages", description: "YouTube animation pricing" },
  { href: "/store/creators/apply", label: "Join our team", description: "Apply as a verified creator" },
];

const STORE_NAV_GROUPS = [
  { id: "shop", label: "Shop", href: "/store/shop", children: SHOP_MENU },
  { id: "hire", label: "Hire team", href: "/store/creators", children: HIRE_MENU },
] as const;

function StoreNavDropdown({
  id,
  label,
  href,
  items,
  openMenu,
  setOpenMenu,
  clearHoverTimer,
  scheduleClose,
}: {
  id: string;
  label: string;
  href: string;
  items: NavItem[];
  openMenu: string | null;
  setOpenMenu: (id: string | null) => void;
  clearHoverTimer: () => void;
  scheduleClose: () => void;
}) {
  const pathname = usePathname();
  const active =
    pathname === href ||
    pathname.startsWith(`${href}/`) ||
    items.some((i) => {
      const base = i.href.split("?")[0] ?? "";
      return base.length > 0 && (pathname === base || pathname.startsWith(`${base}/`));
    });
  const isOpen = openMenu === id;

  return (
    <div
      className="relative"
      onMouseEnter={() => {
        clearHoverTimer();
        setOpenMenu(id);
      }}
      onMouseLeave={scheduleClose}
    >
      <div className="flex items-center">
        <Link
          href={href}
          aria-current={active ? "page" : undefined}
          className={`relative whitespace-nowrap px-3 py-2 text-sm font-medium transition-colors ${
            active || isOpen ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          {label}
          {active && (
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[var(--accent-creative)]"
            />
          )}
        </Link>
        <button
          type="button"
          aria-label={`Toggle ${label} menu`}
          aria-expanded={isOpen}
          aria-controls={`store-nav-panel-${id}`}
          onClick={() => setOpenMenu(isOpen ? null : id)}
          className="-ml-1.5 cursor-pointer rounded-md p-1.5 text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
        >
          <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      </div>

      {isOpen && (
        <div
          id={`store-nav-panel-${id}`}
          className="nav-pop site-header__panel absolute top-full left-0 mt-3 w-72 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] p-1.5 shadow-xl"
        >
          {items.map((item) => (
            <Link
              key={item.href + item.label}
              href={item.href}
              onClick={() => setOpenMenu(null)}
              className="group/item flex items-start justify-between gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-[var(--bg-surface-hover)]"
            >
              <span>
                <span className="block font-medium text-[var(--text-primary)]">{item.label}</span>
                {item.description ? (
                  <span className="mt-0.5 block text-xs text-[var(--text-muted)]">{item.description}</span>
                ) : null}
              </span>
              <ArrowRight
                className="mt-0.5 h-3.5 w-3.5 shrink-0 -translate-x-1 text-[var(--accent-creative-ink)] opacity-0 transition-all duration-200 group-hover/item:translate-x-0 group-hover/item:opacity-100"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

/** Desktop store primary nav — matches marketing `HeaderNav` chrome. */
export function StoreDesktopNav() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearHoverTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    clearHoverTimer();
    closeTimerRef.current = setTimeout(() => setOpenMenu(null), 120);
  };

  useEffect(() => () => clearHoverTimer(), []);

  return (
    <nav aria-label="Store navigation" className="hidden items-center gap-0.5 xl:flex">
      {STORE_NAV_GROUPS.map((group) => (
        <StoreNavDropdown
          key={group.id}
          id={group.id}
          label={group.label}
          href={group.href}
          items={[...group.children]}
          openMenu={openMenu}
          setOpenMenu={setOpenMenu}
          clearHoverTimer={clearHoverTimer}
          scheduleClose={scheduleClose}
        />
      ))}
    </nav>
  );
}

export const STORE_MOBILE_NAV_GROUPS: { heading: string; items: NavItem[] }[] = [
  { heading: "Shop", items: SHOP_MENU },
  { heading: "Hire team", items: HIRE_MENU },
];