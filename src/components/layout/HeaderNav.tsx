"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  GraduationCap,
  Menu,
  X,
} from "lucide-react";
import { RollingText } from "@/components/motion/MotionPrimitives";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { AccountMenu, type AccountMenuUser } from "@/components/account/AccountMenu";

export interface NavProductItem {
  slug: string;
  name: string;
}

export type NavUser = AccountMenuUser;

interface NavChild {
  label: string;
  href: string;
  description?: string;
}

interface NavGroup {
  id: string;
  label: string;
  href: string;
  children?: NavChild[];
}

interface HeaderNavProps {
  user: NavUser | null;
  products: NavProductItem[];
}

export function HeaderNav({ user, products }: HeaderNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [expandedMobile, setExpandedMobile] = useState<Record<string, boolean>>({});
  const [signingOut, setSigningOut] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  const navGroups: NavGroup[] = [
    { id: "home", label: "Home", href: "/" },
    {
      id: "studios",
      label: "Studios",
      href: "/services",
      children: [
        { label: "All Studios", href: "/services", description: "Complete engineering & creative offer" },
        { label: "Technology Studio", href: "/services/technology", description: "Mobile, Web, SaaS & AI" },
        { label: "Creator Studio", href: "/services/creative", description: "2D/3D Animation & Video" },
        { label: "Creative Store", href: "/store", description: "Rigs, PSD Backgrounds & Assets" },
      ],
    },
    {
      id: "products",
      label: "Products",
      href: "/products",
      children: [
        ...products.map((product) => ({
          label: product.name,
          href: `/products/${product.slug}`,
        })),
        { label: "View All Products", href: "/products" },
      ],
    },
    {
      id: "portfolio",
      label: "Portfolio",
      href: "/portfolio",
      children: [
        { label: "All Work", href: "/portfolio" },
        { label: "Apps", href: "/portfolio/apps" },
        { label: "Websites", href: "/portfolio/websites" },
        { label: "Animation & Creative", href: "/portfolio/animation" },
      ],
    },
    {
      id: "company",
      label: "Company",
      href: "/about",
      children: [
        { label: "About Veyomint", href: "/about" },
        { label: "Team", href: "/team" },
        { label: "Blog & Insights", href: "/blog" },
        { label: "Careers", href: "/careers" },
        { label: "FAQs", href: "/faqs" },
      ],
    },
  ];
  const mobileGroups: NavGroup[] = [...navGroups, { id: "academy", label: "Academy", href: "/academy" }];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const clearHoverTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleDropdownClose = () => {
    clearHoverTimer();
    closeTimerRef.current = setTimeout(() => {
      setOpenDropdown(null);
    }, 120);
  };

  useEffect(() => {
    setOpenDropdown(null);
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenDropdown(null);
        if (drawerOpen) {
          setDrawerOpen(false);
          menuButtonRef.current?.focus();
        }
      }
    };

    const onClickOutside = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, [drawerOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header
      ref={headerRef}
      className={`site-header sticky top-0 z-40 border-b transition-[border-color,background-color] duration-300 ${
        scrolled || drawerOpen ? "border-[var(--border-subtle)]" : "border-transparent"
      }`}
    >
      {/* Main 7-item Navigation Row */}
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg py-1 pr-2 text-lg font-semibold tracking-[-0.01em] text-[var(--text-primary)]"
        >
          <Image
            src="/logo.png"
            alt="Veyomint logo"
            width={34}
            height={34}
            className="h-8 w-8 rounded-full object-contain"
            priority
          />
          <span>Veyomint</span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-0.5 xl:flex">
          {navGroups.map((group) => {
            const active = isActive(group.href);
            const hasChildren = Boolean(group.children?.length);
            const isOpen = openDropdown === group.id;

            return (
              <div
                key={group.id}
                className="relative"
                onMouseEnter={() => {
                  if (hasChildren) {
                    clearHoverTimer();
                    setOpenDropdown(group.id);
                  }
                }}
                onMouseLeave={() => {
                  if (hasChildren) {
                    scheduleDropdownClose();
                  }
                }}
              >
                <div className="flex items-center">
                  <Link
                    href={group.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative whitespace-nowrap px-3 py-2 text-sm font-medium transition-colors ${
                      active || isOpen
                        ? "text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {group.label}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[var(--accent-creative)]"
                      />
                    )}
                  </Link>
                  {hasChildren && (
                    <button
                      type="button"
                      aria-label={`Toggle ${group.label} menu`}
                      aria-expanded={isOpen}
                      aria-controls={`nav-menu-${group.id}`}
                      onClick={() => setOpenDropdown(isOpen ? null : group.id)}
                      className="-ml-1.5 rounded-md p-1.5 text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
                    >
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-150 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>

                {hasChildren && isOpen && (
                  <div
                    id={`nav-menu-${group.id}`}
                    className="nav-pop site-header__panel absolute top-full left-0 mt-3 w-72 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] p-1.5 shadow-xl"
                  >
                    {group.children?.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className="group/item flex items-start justify-between gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-[var(--bg-surface-hover)]"
                      >
                        <span>
                        <span className="block font-medium text-[var(--text-primary)]">
                          {child.label}
                        </span>
                        {child.description && (
                          <span className="mt-0.5 block text-xs text-[var(--text-muted)]">
                            {child.description}
                          </span>
                        )}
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
          })}

          {/* Single dedicated Academy entry */}
          <Link
            href="/academy"
            className={`ml-1 inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-sm font-semibold transition ${
              isActive("/academy")
                ? "border-[var(--border-medium)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                : "border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-medium)]"
            }`}
          >
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
            Academy
          </Link>
        </nav>

        {/* Theme + account, then the primary CTA (desktop) or menu button (mobile) */}
        <div className="flex shrink-0 items-center gap-1">
          <ThemeToggle iconOnly />
          <div className="hidden sm:block">
            {user ? (
              <AccountMenu user={user} />
            ) : (
              <Link
                href="/login"
                className="inline-flex h-9 items-center whitespace-nowrap rounded-lg px-3 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
              >
                Sign In
              </Link>
            )}
          </div>
          <Link
            href="/contact"
            className="group ml-2 hidden h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)] xl:inline-flex"
          >
            <RollingText>Start a Project</RollingText>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            className="ml-1 inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] xl:hidden"
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {drawerOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="nav-pop fixed inset-x-0 top-[73px] z-50 flex h-[calc(100dvh-73px)] flex-col justify-between overflow-y-auto border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-5 xl:hidden"
        >
          <nav aria-label="Mobile links" className="border-t border-[var(--border-subtle)]">
            {mobileGroups.map((group, index) => {
              const hasChildren = Boolean(group.children?.length);
              const isExpanded = Boolean(expandedMobile[group.id]);

              return (
                <div
                  key={group.id}
                  className="drawer-item border-b border-[var(--border-subtle)]"
                  style={{ animationDelay: `${60 + index * 45}ms` }}
                >
                  <div className="flex items-center justify-between">
                    <Link
                      href={group.href}
                      aria-current={isActive(group.href) ? "page" : undefined}
                      className="flex flex-1 items-baseline gap-4 py-4"
                    >
                      <span className="font-mono text-xs text-[var(--text-muted)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={`text-2xl font-medium tracking-[-0.02em] ${
                          isActive(group.href)
                            ? "text-[var(--accent-creative-ink)]"
                            : "text-[var(--text-primary)]"
                        }`}
                      >
                        {group.label}
                      </span>
                    </Link>
                    {hasChildren && (
                      <button
                        type="button"
                        aria-label={`Expand ${group.label}`}
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedMobile((prev) => ({
                            ...prev,
                            [group.id]: !prev[group.id],
                          }))
                        }
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    )}
                  </div>

                  {hasChildren && isExpanded && (
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 pb-4 pl-9">
                      {group.children?.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className="py-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Sticky Mobile Drawer Footer */}
          <div className="mt-6 space-y-3 border-t border-[var(--border-subtle)] pt-4">
            <Link
              href="/contact"
              className="group flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-creative)] px-4 text-base font-semibold text-[var(--text-inverse)]"
            >
              Start a Project
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--text-secondary)]">
              <div className="flex items-center gap-4">
                {user ? (
                  <>
                    <Link href="/academy/dashboard" className="py-2 font-medium">
                      My Courses
                    </Link>
                    {user.role === "SUPER_ADMIN" && (
                      <Link href="/super-admin" className="py-2 font-medium text-[var(--accent-tech-ink)]">
                        Super Admin
                      </Link>
                    )}
                    {user.role === "ACADEMY_ADMIN" && (
                      <Link href="/academy-admin" className="py-2 font-medium text-[var(--accent-tech-ink)]">
                        Academy Admin
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={signingOut}
                      className="py-2 text-[var(--text-muted)]"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <Link href="/login" className="py-2 font-medium">
                    Sign In to Academy
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
