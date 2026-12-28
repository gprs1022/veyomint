import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { AdminSidebarControls } from "@/components/layout/AdminSidebarControls";

/** Shared admin portal frame (sidebar + scrollable main). */
export function AdminDashboardChrome({
  portalLabel,
  portalAccentClass,
  userLine,
  subtitle,
  mobileSiteHref = "/",
  nav,
  children,
}: {
  portalLabel: string;
  portalAccentClass: string;
  userLine: string;
  subtitle?: string;
  mobileSiteHref?: string;
  nav: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)] lg:grid lg:grid-cols-[minmax(0,17rem)_1fr]">
      <aside className="flex flex-col border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] lg:sticky lg:top-0 lg:max-h-dvh lg:border-r lg:border-b-0">
        <div className="border-b border-[var(--border-subtle)] p-5">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" className="inline-flex min-w-0 items-center gap-2.5">
              <Image src="/favicon.png" alt="" width={32} height={32} className="h-8 w-8 rounded-lg" />
              <span className="truncate text-sm font-semibold text-[var(--text-primary)]">Veyomint</span>
            </Link>
            <Link
              href={mobileSiteHref}
              className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] lg:hidden"
            >
              Site <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <p className={`mt-4 text-[10px] font-bold tracking-wider uppercase ${portalAccentClass}`}>{portalLabel}</p>
          {subtitle ? <p className="mt-1 truncate text-sm font-semibold text-[var(--text-primary)]">{subtitle}</p> : null}
          <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">{userLine}</p>
        </div>

        <nav className="flex flex-1 flex-col gap-0.5 overflow-x-auto overflow-y-auto p-3 lg:overflow-x-visible">{nav}</nav>

        <div className="mt-auto hidden border-t border-[var(--border-subtle)] p-4 lg:block">
          <Link
            href="/"
            className="mb-3 inline-flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Public site
          </Link>
          <AdminSidebarControls />
        </div>
        <div className="border-t border-[var(--border-subtle)] p-4 lg:hidden">
          <AdminSidebarControls />
        </div>
      </aside>

      <main className="min-w-0 p-5 sm:p-8 lg:p-10">
        <div className="mx-auto max-w-6xl space-y-8">{children}</div>
      </main>
    </div>
  );
}