"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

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
  { href: "/store/voice-artists/apply", label: "Join our team", description: "Apply as a verified creator" },
];

function StoreNavDropdown({
  menuId,
  label,
  items,
  openMenu,
  setOpenMenu,
}: {
  menuId: string;
  label: string;
  items: NavItem[];
  openMenu: string | null;
  setOpenMenu: (id: string | null) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const isOpen = openMenu === menuId;

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpenMenu(null);
    }
    if (isOpen) document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [isOpen, setOpenMenu]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        id={`store-nav-${menuId}`}
        aria-expanded={isOpen}
        aria-controls={`store-nav-panel-${menuId}`}
        onClick={() => setOpenMenu(isOpen ? null : menuId)}
        className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        {label}
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {isOpen && (
        <div
          id={`store-nav-panel-${menuId}`}
          role="menu"
          aria-labelledby={`store-nav-${menuId}`}
          className="nav-pop absolute top-full left-0 z-50 mt-2 w-72 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 shadow-xl"
        >
          {items.map((item) => (
            <Link
              key={item.href + item.label}
              role="menuitem"
              href={item.href}
              onClick={() => setOpenMenu(null)}
              className="block rounded-lg px-3 py-2.5 hover:bg-[var(--bg-surface-hover)]"
            >
              <span className="block text-sm font-medium text-[var(--text-primary)]">{item.label}</span>
              {item.description && (
                <span className="mt-0.5 block text-xs text-[var(--text-muted)]">{item.description}</span>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

/** Desktop store primary nav — Shop ▾ and Hire team ▾ (IMP-011). */
export function StoreDesktopNav() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  return (
    <nav aria-label="Store navigation" className="hidden items-center gap-1 md:flex">
      <StoreNavDropdown menuId="shop" label="Shop" items={SHOP_MENU} openMenu={openMenu} setOpenMenu={setOpenMenu} />
      <StoreNavDropdown
        menuId="hire"
        label="Hire team"
        items={HIRE_MENU}
        openMenu={openMenu}
        setOpenMenu={setOpenMenu}
      />
    </nav>
  );
}

export const STORE_MOBILE_NAV_GROUPS: { heading: string; items: NavItem[] }[] = [
  { heading: "Shop", items: SHOP_MENU },
  { heading: "Hire team", items: HIRE_MENU },
];