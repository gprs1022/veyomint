"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const PILLAR_LINK =
  "rounded-lg px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]";
const PILLAR_ACTIVE =
  "rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] ring-1 ring-[var(--border-subtle)]";

function pillarClass(active: boolean) {
  return active ? PILLAR_ACTIVE : PILLAR_LINK;
}

/** Academy / Store / Account cross-links for signed-in workspace pages. */
export function AuthenticatedPillarNav() {
  const pathname = usePathname() ?? "/";

  const academyActive =
    pathname.startsWith("/academy/dashboard") || pathname.startsWith("/academy/billing");
  const storeActive = pathname.startsWith("/store/account");
  const accountActive =
    pathname === "/account" ||
    (pathname.startsWith("/account/") &&
      !pathname.startsWith("/account/orders") &&
      !pathname.startsWith("/account/downloads"));

  return (
    <nav
      className="mb-6 flex flex-wrap items-center gap-2 border-b border-[var(--border-subtle)] pb-4"
      aria-label="Workspace areas"
    >
      <Link href="/academy/dashboard" className={pillarClass(academyActive)}>
        Academy
      </Link>
      <Link href="/store/account" className={pillarClass(storeActive)}>
        Store
      </Link>
      <Link href="/account" className={pillarClass(accountActive)}>
        My account
      </Link>
    </nav>
  );
}