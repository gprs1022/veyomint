"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ADMIN_ICONS, type AdminIconKey } from "@/components/admin/admin-icons";

function isNavActive(pathname: string, href: string, end: boolean): boolean {
  if (end) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminNavLink({
  href,
  label,
  icon,
  end = false,
  iconClassName = "text-[var(--text-muted)]",
}: {
  href: string;
  label: string;
  icon: AdminIconKey;
  end?: boolean;
  iconClassName?: string;
}) {
  const pathname = usePathname() ?? "";
  const active = isNavActive(pathname, href, end);
  const Icon = ADMIN_ICONS[icon];

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex w-full shrink-0 items-center gap-2.5 rounded-lg border-l-2 px-3 py-2.5 text-sm font-medium transition ${
        active
          ? "border-[var(--accent-creative)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          : "border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
      }`}
    >
      <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[var(--accent-creative-ink)]" : iconClassName}`} aria-hidden="true" />
      {label}
    </Link>
  );
}