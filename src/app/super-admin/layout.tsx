import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Building2,
  ExternalLink,
  FileText,
  Globe2,
  GraduationCap,
  ShieldAlert,
  ShoppingBag,
} from "lucide-react";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { ForbiddenError } from "@/lib/http";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { AdminSidebarControls } from "@/components/layout/AdminSidebarControls";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: NOINDEX_ROBOTS,
};

export default async function SuperAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let session;
  try {
    session = await requireSuperAdmin();
  } catch (err) {
    if (err instanceof ForbiddenError) {
      redirect("/academy/dashboard");
    }
    redirect("/login?callbackUrl=/super-admin");
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between lg:block">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-tech-ink)]">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              Super Admin
            </p>
            <p className="mt-1 truncate text-xs text-[var(--text-muted)]">
              {session.user.email}
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] lg:hidden"
          >
            Site <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <nav aria-label="Super Admin navigation" className="mt-5 flex gap-2 overflow-x-auto lg:flex-col">
          <Link
            href="/super-admin"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
          >
            <Building2 className="h-4 w-4 text-[var(--accent-tech-ink)]" aria-hidden="true" />
            Platform &amp; Academies
          </Link>
          <Link
            href="/academy-admin"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
          >
            <GraduationCap className="h-4 w-4 text-[var(--accent-creative-ink)]" aria-hidden="true" />
            Academy Workspace
          </Link>
          <Link
            href="/admin/cms"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
          >
            <FileText className="h-4 w-4 text-[var(--accent-tech-ink)]" aria-hidden="true" />
            Website &amp; Team CMS
          </Link>
          <Link
            href="/super-admin/seo"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
          >
            <Globe2 className="h-4 w-4 text-[var(--accent-creative-ink)]" aria-hidden="true" />
            SEO &amp; Local Search
          </Link>
          <Link
            href="/admin/store"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
          >
            <ShoppingBag className="h-4 w-4 text-[var(--accent-tech-ink)]" aria-hidden="true" />
            Creative Store
          </Link>
          <Link
            href="/"
            className="hidden items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] lg:mt-6 lg:inline-flex"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Public Site
          </Link>
        </nav>
        <AdminSidebarControls />
      </aside>

      <main className="min-w-0 p-5 sm:p-8">{children}</main>
    </div>
  );
}
