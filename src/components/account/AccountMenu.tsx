"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut, User } from "lucide-react";
import { getNameInitials } from "@/modules/cms/cms.types";
import {
  ACCOUNT_APPLICATION_STATUS_NAV_LABEL,
  ACCOUNT_APPLICATION_STATUS_PATH,
} from "@/modules/account/account-hub.copy";
import { shouldShowMarketplaceRolesNav } from "@/modules/account/account-marketplace-visibility";
import { CAPABILITY_LABELS } from "@/modules/account/capabilities.schema";
import { PlatformCapability, type CapabilityStatus } from "@prisma/client";

export interface AccountMenuUser {
  name: string;
  email: string;
  role: "USER" | "ACADEMY_ADMIN" | "SUPER_ADMIN";
  customerRole: "BUYER" | "STUDENT" | "BOTH" | null;
  staffAcademyName?: string | null;
  capabilities?: { capability: PlatformCapability; status: CapabilityStatus }[];
}

function userHasStudentAccess(user: AccountMenuUser): boolean {
  if (user.customerRole === "STUDENT" || user.customerRole === "BOTH") {
    return true;
  }
  return (
    user.capabilities?.some(
      (c) => c.capability === PlatformCapability.STUDENT && c.status === "ACTIVE",
    ) ?? false
  );
}

function capabilitySubtitle(user: AccountMenuUser): string {
  const fromCaps =
    user.capabilities
      ?.filter((c) => c.status === "ACTIVE")
      .map((c) => CAPABILITY_LABELS[c.capability]) ?? [];
  const staff =
    user.role === "SUPER_ADMIN"
      ? "Super Admin"
      : user.role === "ACADEMY_ADMIN"
        ? `Academy Admin${user.staffAcademyName ? ` · ${user.staffAcademyName}` : ""}`
        : null;
  const parts = [...fromCaps.slice(0, 3)];
  if (staff) parts.unshift(staff);
  return parts.join(" · ") || "Buyer";
}

export function AccountMenu({
  user,
  extraLinks,
  emphasis = "default",
}: {
  user: AccountMenuUser;
  /** Shown under a "Store" heading (e.g. verify license on Creative Store). */
  extraLinks?: { href: string; label: string }[];
  /** High-contrast trigger for dark marketing headers. */
  emphasis?: "default" | "header";
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearHoverTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleMenuClose = () => {
    clearHoverTimer();
    closeTimerRef.current = setTimeout(() => setOpen(false), 140);
  };

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!panelRef.current?.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  useEffect(() => () => clearHoverTimer(), []);

  async function signOut() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  const links: { href: string; label: string; section?: string }[] = [];

  if (user.role === "SUPER_ADMIN") {
    links.push({ href: "/super-admin", label: "Super Admin", section: "work" });
    links.push({ href: "/admin/cms", label: "Website CMS", section: "work" });
  } else if (user.role === "ACADEMY_ADMIN") {
    links.push({ href: "/academy-admin", label: "Academy Admin", section: "work" });
  }

  links.push({ href: "/account", label: "Dashboard" });
  if (userHasStudentAccess(user)) {
    links.push({ href: "/academy/dashboard", label: "Courses" });
  }
  links.push({ href: "/account/profile", label: "Profile" });
  links.push({ href: "/account/orders", label: "Orders & purchase history" });
  links.push({ href: "/account/downloads", label: "Downloads" });
  links.push({ href: "/account/inquiries", label: "Projects & inquiries" });
  if (
    shouldShowMarketplaceRolesNav(
      { role: user.role },
      user.capabilities ?? [],
    )
  ) {
    links.push({
      href: ACCOUNT_APPLICATION_STATUS_PATH,
      label: ACCOUNT_APPLICATION_STATUS_NAV_LABEL,
    });
  }
  links.push({ href: "/account/settings", label: "Account settings" });
  links.push({ href: "/support", label: "Help & support" });

  const subtitle = capabilitySubtitle(user);
  const isHeader = emphasis === "header";

  return (
    <div
      className="relative"
      ref={panelRef}
      onMouseEnter={() => {
        if (!isHeader) return;
        clearHoverTimer();
        setOpen(true);
      }}
      onMouseLeave={() => {
        if (!isHeader) return;
        scheduleMenuClose();
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Account menu for ${user.name}`}
        className={
          isHeader
            ? "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent-creative)] text-[11px] font-bold tracking-tight text-[var(--text-inverse)] shadow-[0_0_0_2px_var(--bg-canvas),0_0_0_3px_color-mix(in_srgb,var(--accent-creative)_55%,transparent)] transition-transform hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            : "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] text-xs font-semibold hover:bg-[var(--bg-surface-hover)] sm:w-auto sm:max-w-[12rem] sm:gap-2 sm:px-2.5"
        }
      >
        <span
          aria-hidden={!isHeader}
          className={
            isHeader
              ? "leading-none"
              : "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent-tech-bg)] text-[10px] font-bold text-[var(--accent-tech-ink)]"
          }
        >
          {getNameInitials(user.name)}
        </span>
        {!isHeader ? (
          <>
            <span className="hidden truncate sm:inline">{user.name.split(/\s+/)[0]}</span>
            <ChevronDown className="hidden h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] sm:block" aria-hidden="true" />
          </>
        ) : null}
      </button>
      {open ? (
        <div className="absolute right-0 top-full z-50 pt-2">
          <div
            role="menu"
            className="max-h-[min(28rem,70vh)] min-w-[15rem] overflow-y-auto rounded-xl border border-[var(--border-medium)] bg-[var(--bg-surface)] py-1.5 shadow-xl"
          >
          <p className="border-b border-[var(--border-subtle)] px-3.5 py-2 text-[11px] text-[var(--text-muted)]">
            <span className="block truncate font-medium text-[var(--text-primary)]">{user.name}</span>
            <span className="block truncate">{user.email}</span>
            <span className="mt-1 block truncate text-[10px]">{subtitle}</span>
          </p>
          {extraLinks && extraLinks.length > 0 && (
            <>
              <p className="px-3.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Store
              </p>
              {extraLinks.map((item) => (
                <Link
                  key={item.href}
                  role="menuitem"
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 px-3.5 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                >
                  <User className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                  {item.label}
                </Link>
              ))}
            </>
          )}
          {links.map((item, i) => {
            const showWorkHeader = item.section === "work" && (i === 0 || links[i - 1]?.section !== "work");
            return (
              <React.Fragment key={`${item.href}-${item.label}`}>
                {showWorkHeader && (
                  <p className="px-3.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Work
                  </p>
                )}
                <Link
                  role="menuitem"
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 px-3.5 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                >
                  <User className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                  {item.label}
                </Link>
              </React.Fragment>
            );
          })}
          <button
            type="button"
            role="menuitem"
            disabled={signingOut}
            onClick={() => {
              setOpen(false);
              void signOut();
            }}
            className="flex w-full items-center gap-2 border-t border-[var(--border-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            {signingOut ? "Logging out…" : "Log out"}
          </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}