"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { CapabilityStatus, PlatformCapability, UserRole } from "@prisma/client";
import {
  ACCOUNT_APPLICATION_STATUS_NAV_LABEL,
  ACCOUNT_APPLICATION_STATUS_PATH,
  ACCOUNT_MARKETPLACE_ROLES_PATH,
} from "@/modules/account/account-hub.copy";
import { shouldShowMarketplaceRolesNav } from "@/modules/account/account-marketplace-visibility";
import { CAPABILITY_LABELS } from "@/modules/account/capabilities.schema";

export interface AccountShellNavUser {
  name: string;
  role: UserRole;
  staffAcademyName: string | null;
  capabilities: { capability: PlatformCapability; status: CapabilityStatus }[];
}

const NAV_LINK =
  "flex items-center rounded-lg border-l-2 border-transparent px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]";
const NAV_ACTIVE =
  "flex items-center rounded-lg border-l-2 border-[var(--accent-creative)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-medium text-[var(--text-primary)]";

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
  const showApplicationStatus = shouldShowMarketplaceRolesNav(user, user.capabilities);
  const statusPaths = [ACCOUNT_APPLICATION_STATUS_PATH, ACCOUNT_MARKETPLACE_ROLES_PATH] as const;

  function statusNavClass() {
    const active = statusPaths.some(
      (href) => activePath === href || activePath.startsWith(`${href}/`),
    );
    return active ? NAV_ACTIVE : NAV_LINK;
  }

  function navClass(href: string) {
    return activePath === href || activePath.startsWith(`${href}/`) ? NAV_ACTIVE : NAV_LINK;
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 lg:flex-row lg:px-6">
      <aside className="w-full shrink-0 lg:w-60">
        <div className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-5 lg:sticky lg:top-24">
          <div className="flex items-center gap-2.5">
            <Image src="/favicon.png" alt="" width={28} height={28} className="h-7 w-7 rounded-md" />
            <p className="font-[var(--font-jetbrains-mono)] text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
              My account
            </p>
          </div>
          <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">{user.name}</p>
          {activeCaps ? <p className="mt-1 text-xs text-[var(--text-muted)]">{activeCaps}</p> : null}
          {isStaff && user.staffAcademyName ? (
            <p className="mt-1 text-xs text-[var(--accent-creative-ink)]">Work: {user.staffAcademyName}</p>
          ) : null}
          <nav className="mt-6 space-y-0.5" aria-label="Account navigation">
            <Link href="/account" className={navClass("/account")}>
              Overview
            </Link>
            <Link href="/account/profile" className={navClass("/account/profile")}>
              My profile
            </Link>
            {showApplicationStatus ? (
              <Link href={ACCOUNT_APPLICATION_STATUS_PATH} className={statusNavClass()}>
                {ACCOUNT_APPLICATION_STATUS_NAV_LABEL}
              </Link>
            ) : null}
            <Link href="/account/settings" className={navClass("/account/settings")}>
              Settings
            </Link>
            <p className="pt-4 font-[var(--font-jetbrains-mono)] text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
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
            {isStaff ? (
              <>
                <p className="pt-4 font-[var(--font-jetbrains-mono)] text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
                  Work
                </p>
                {user.role === "SUPER_ADMIN" ? (
                  <Link href="/super-admin" className={NAV_LINK}>
                    Super Admin
                  </Link>
                ) : null}
                {user.role === "ACADEMY_ADMIN" ? (
                  <Link href="/academy-admin" className={NAV_LINK}>
                    Academy Admin
                  </Link>
                ) : null}
                {user.role === "SUPER_ADMIN" ? (
                  <Link href="/admin/cms" className={NAV_LINK}>
                    Website CMS
                  </Link>
                ) : null}
              </>
            ) : null}
          </nav>
        </div>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}