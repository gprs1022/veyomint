import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { ForbiddenError } from "@/lib/http";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { AdminDashboardChrome } from "@/components/admin/AdminDashboardChrome";
import { AdminNavLink } from "@/components/admin/AdminNavLink";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Super Admin | Veyomint" },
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
    <AdminDashboardChrome
      portalLabel="Super Admin"
      portalAccentClass="text-[var(--accent-creative-ink)]"
      userLine={session.user.email}
      nav={
        <>
          <AdminNavLink href="/super-admin" label="Platform & Academies" icon="building" end />
          <AdminNavLink href="/super-admin/users" label="User management" icon="users" />
          <AdminNavLink href="/academy-admin" label="Academy Workspace" icon="graduation" iconClassName="text-[var(--accent-creative-ink)]" />
          <AdminNavLink href="/admin/cms" label="Website & Team CMS" icon="file" />
          <AdminNavLink href="/super-admin/seo" label="SEO & Local Search" icon="globe" />
          <AdminNavLink href="/admin/store" label="Creative Store" icon="shop" />
        </>
      }
    >
      {children}
    </AdminDashboardChrome>
  );
}