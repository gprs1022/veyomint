import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Building2, ExternalLink, GraduationCap } from "lucide-react";
import { requireAcademyAdmin } from "@/lib/auth/guards";
import { ForbiddenError } from "@/lib/http";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { AdminSidebarControls } from "@/components/layout/AdminSidebarControls";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Academy Admin Portal",
  robots: NOINDEX_ROBOTS,
};

export default async function AcademyAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let ctx;
  try {
    ctx = await requireAcademyAdmin();
  } catch (err) {
    if (err instanceof ForbiddenError) {
      redirect("/academy/dashboard");
    }
    redirect("/login?callbackUrl=/academy-admin");
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between lg:block">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-creative-ink)]">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              Academy Admin
            </p>
            <p className="mt-1 truncate text-sm font-bold text-[var(--text-primary)]">
              {ctx.academy.name}
            </p>
            <p className="truncate text-xs text-[var(--text-muted)]">
              {ctx.session.user.email}
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] lg:hidden"
          >
            Site <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <nav aria-label="Academy Admin navigation" className="mt-5 flex gap-2 overflow-x-auto lg:flex-col">
          <Link
            href="/academy-admin"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
          >
            <Building2 className="h-4 w-4 text-[var(--accent-creative-ink)]" aria-hidden="true" />
            Academy Operations
          </Link>
          {ctx.session.user.role === "SUPER_ADMIN" && (
            <Link
              href="/super-admin"
              className="inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--accent-tech-ink)] hover:bg-[var(--bg-surface-hover)]"
            >
              ← Super Admin Portal
            </Link>
          )}
          <Link
            href="/academy"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Academy Catalog
          </Link>
          <Link
            href="/account"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
          >
            My account
          </Link>
        </nav>
        <AdminSidebarControls />
      </aside>

      <main className="min-w-0 p-5 sm:p-8">{children}</main>
    </div>
  );
}
