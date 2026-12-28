import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAcademyAdmin } from "@/lib/auth/guards";
import { ForbiddenError } from "@/lib/http";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { AdminAcademyNavExtras } from "@/components/admin/AdminAcademyNavExtras";
import { AdminDashboardChrome } from "@/components/admin/AdminDashboardChrome";
import { AdminNavLink } from "@/components/admin/AdminNavLink";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Academy Admin Portal | Veyomint" },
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
    <AdminDashboardChrome
      portalLabel="Academy Admin"
      portalAccentClass="text-[var(--accent-creative-ink)]"
      subtitle={ctx.academy.name}
      userLine={ctx.session.user.email}
      nav={
        <>
          <AdminNavLink href="/academy-admin" label="Academy operations" icon="building" end />
          {ctx.session.user.role === "SUPER_ADMIN" ? (
            <AdminNavLink href="/super-admin" label="Super Admin portal" icon="graduation" />
          ) : null}
          <AdminAcademyNavExtras />
        </>
      }
    >
      {children}
    </AdminDashboardChrome>
  );
}