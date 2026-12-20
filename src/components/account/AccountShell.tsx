"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CapabilityStatus, PlatformCapability, UserRole } from "@prisma/client";
import { CAPABILITY_LABELS } from "@/modules/account/capabilities.schema";

export interface AccountShellNavUser {
  name: string;
  role: UserRole;
  staffAcademyName: string | null;
  capabilities: { capability: PlatformCapability; status: CapabilityStatus }[];
}

const NAV_LINK =
  "block rounded-lg px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]";
const NAV_ACTIVE =
  "block rounded-lg bg-[var(--accent-tech-bg)] px-3 py-2 text-sm font-medium text-[var(--accent-tech-ink)]";

export function AccountShell({
  user,
  children,
}: {
  user: AccountShellNavUser;
  children: React.ReactNode;
}) {
  const activePath = usePathname() ?? "/account";
  const isStaff = user.role === "SUPER_ADMIN" || user.role === "ACADEMY_ADMIN";
  const activeCaps = user.capabilities
    .filter((c) => c.status === "ACTIVE")
    .map((c) => CAPABILITY_LABELS[c.capability])
    .join(" · ");

  function navClass(href: string) {
    return activePath === href || activePath.startsWith(`${href}/`) ? NAV_ACTIVE : NAV_LINK;
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 lg:flex-row lg:px-6">
      <aside className="w-full shrink-0 lg:w-56">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Account</p>
        <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">{user.name}</p>
        {activeCaps && (
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">{activeCaps}</p>
        )}
        {isStaff && user.staffAcademyName && (
          <p className="mt-1 text-xs text-[var(--accent-tech-ink)]">Work: {user.staffAcademyName}</p>
        )}
        <nav className="mt-6 space-y-1" aria-label="Account navigation">
          <Link href="/account" className={navClass("/account")}>
            Overview
          </Link>
          <Link href="/account/profile" className={navClass("/account/profile")}>
            My profile
          </Link>
          <Link href="/account/roles" className={navClass("/account/roles")}>
            Manage roles
          </Link>
          <Link href="/account/settings" className={navClass("/account/settings")}>
            Settings
          </Link>
          <p className="pt-4 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Purchases
          </p>
          <Link href="/account/orders" className={navClass("/account/orders")}>
            My orders
          </Link>
          <Link href="/account/downloads" className={navClass("/account/downloads")}>
            Downloads
          </Link>
          <Link href="/account/courses" className={navClass("/account/courses")}>
            My courses
          </Link>
          <Link href="/account/inquiries" className={navClass("/account/inquiries")}>
            My inquiries
          </Link>
          {isStaff && (
            <>
              <p className="pt-4 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Work
              </p>
              {user.role === "SUPER_ADMIN" && (
                <Link href="/super-admin" className={NAV_LINK}>
                  Super Admin
                </Link>
              )}
              {user.role === "ACADEMY_ADMIN" && (
                <Link href="/academy-admin" className={NAV_LINK}>
                  Academy Admin
                </Link>
              )}
              {user.role === "SUPER_ADMIN" && (
                <Link href="/admin/cms" className={NAV_LINK}>
                  Website CMS
                </Link>
              )}
            </>
          )}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}