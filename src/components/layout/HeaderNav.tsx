"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, GraduationCap, LogOut, Menu, ShieldCheck, X } from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { SocialIconRow } from "@/components/layout/SocialLinks";

export interface NavProductItem {
  slug: string;
  name: string;
}

export interface NavUser {
  name: string;
  role: "STUDENT" | "ACADEMY_ADMIN" | "SUPER_ADMIN";
}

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
      className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 backdrop-blur-md"
    >
      {/* Slim Utility Bar for Portal Links (keeps primary marketing nav uncluttered) */}
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/80">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-4 text-xs text-[var(--text-muted)] sm:px-6 lg:px-8">
          <span className="truncate">
            Veyomint <span className="hidden sm:inline">• Technology Company &amp; Creator Studio</span>
          </span>
          <div className="flex items-center gap-3 whitespace-nowrap">
            <SocialIconRow variant="compact" className="hidden sm:flex" />
            <ThemeToggle />
            {user ? (
              <>
                <Link
                  href="/academy/dashboard"
                  className="font-medium text-[var(--text-secondary)] transition hover:text-[var(--accent-creative-ink)]"
                >
                  My Courses
                </Link>
                {user.role === "SUPER_ADMIN" && (
                  <Link
                    href="/super-admin"
                    className="inline-flex items-center gap-1 font-medium text-[var(--accent-tech-ink)] transition hover:opacity-80"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Super Admin
                  </Link>
                )}
                {user.role === "ACADEMY_ADMIN" && (
                  <Link
                    href="/academy-admin"
                    className="inline-flex items-center gap-1 font-medium text-[var(--accent-tech-ink)] transition hover:opacity-80"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Academy Admin
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="inline-flex items-center gap-1 text-[var(--text-muted)] transition hover:text-[var(--text-primary)] disabled:opacity-50"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  {signingOut ? "Signing out..." : "Sign Out"}
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main 7-item Navigation Row */}
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg py-1 pr-2 text-lg font-bold tracking-tight text-[var(--text-primary)]"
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
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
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
                    className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                      active
                        ? "bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {group.label}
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
                    className="absolute left-0 top-full mt-1.5 w-64 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-surface)] p-2 shadow-xl"
                  >
                    {group.children?.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className="block rounded-lg px-3 py-2 text-sm transition hover:bg-[var(--bg-surface-hover)]"
                      >
                        <span className="block font-medium text-[var(--text-primary)]">
                          {child.label}
                        </span>
                        {child.description && (
                          <span className="mt-0.5 block text-xs text-[var(--text-muted)]">
                            {child.description}
                          </span>
                        )}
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
                ? "border-[var(--border-creative)] bg-[var(--accent-creative-bg)] text-[var(--accent-creative-ink)]"
                : "border-[var(--border-creative)] bg-[var(--accent-creative-bg)] text-[var(--accent-creative-ink)] hover:opacity-90"
            }`}
          >
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
            Academy
          </Link>
        </nav>

        {/* Primary CTA + Mobile Toggle */}
        <div className="flex items-center gap-3">
          <Link
            href="/contact"
            className="hidden whitespace-nowrap rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90 lg:inline-flex"
          >
            Start a Project
          </Link>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] lg:hidden"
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
          className="fixed inset-x-0 top-[109px] z-50 flex h-[calc(100dvh-109px)] flex-col justify-between overflow-y-auto border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-5 lg:hidden"
        >
          <nav aria-label="Mobile links" className="space-y-1">
            {navGroups.map((group) => {
              const hasChildren = Boolean(group.children?.length);
              const isExpanded = Boolean(expandedMobile[group.id]);

              return (
                <div key={group.id} className="rounded-lg border border-transparent">
                  <div className="flex items-center justify-between">
                    <Link
                      href={group.href}
                      className={`flex-1 rounded-lg px-3 py-3 text-base font-medium ${
                        isActive(group.href)
                          ? "text-[var(--text-primary)] bg-white/8"
                          : "text-[var(--text-secondary)]"
                      }`}
                    >
                      {group.label}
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
                        className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--text-primary)]"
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
                    <div className="mb-2 ml-4 space-y-1 border-l border-[var(--border-subtle)] pl-3">
                      {group.children?.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className="block rounded-md px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <Link
              href="/academy"
              className="mt-2 flex items-center gap-2 rounded-lg border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] px-3 py-3 text-base font-semibold text-[var(--accent-creative-ink)]"
            >
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
              Academy
            </Link>
          </nav>

          {/* Sticky Mobile Drawer Footer */}
          <div className="mt-6 space-y-3 border-t border-[var(--border-subtle)] pt-4">
            <Link
              href="/contact"
              className="flex h-11 w-full items-center justify-center rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)]"
            >
              Start a Project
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
              <SocialIconRow variant="compact" />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
