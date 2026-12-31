import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { requireAdmin } from "@/lib/auth/guards";
import { ForbiddenError } from "@/lib/http";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { AdminDashboardChrome } from "@/components/admin/AdminDashboardChrome";
import { AdminNavLink } from "@/components/admin/AdminNavLink";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Operations Admin",
  robots: NOINDEX_ROBOTS,
};

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let adminSession;
  try {
    adminSession = await requireAdmin();
  } catch (err) {
    if (err instanceof ForbiddenError) {
      redirect("/academy/dashboard");
    }
    redirect("/login?callbackUrl=/admin");
  }

  return (
    <AdminDashboardChrome
      portalLabel="Operations Admin"
      portalAccentClass="text-[var(--accent-tech-ink)]"
      userLine={adminSession.user.email}
      nav={
        <>
          <AdminNavLink href="/admin" label="Overview" icon="layout" end />
          <AdminNavLink href="/admin/academy" label="Academy Manager" icon="graduation" />
          <AdminNavLink href="/admin/payments" label="Payments" icon="rupee" />
          <AdminNavLink href="/admin/cms" label="Website CMS" icon="file" />
          {adminSession.user.role === UserRole.SUPER_ADMIN ? (
            <AdminNavLink href="/admin/store" label="Creative Store" icon="shop" />
          ) : null}
          <AdminNavLink href="/super-admin" label="Super Admin portal" icon="shield" />
        </>
      }
    >
      {children}
    </AdminDashboardChrome>
  );
}