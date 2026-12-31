import type { Metadata } from "next";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { prisma } from "@/lib/db";
import { AdminPageHeader } from "@/components/admin/AdminDashboardUi";
import { SuperAdminUsersClient } from "@/components/academy/SuperAdminUsersClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "User Management | Super Admin",
};

export default async function SuperAdminUsersPage() {
  const session = await requireSuperAdmin();
  const academies = process.env.DATABASE_URL
    ? await prisma.academy.findMany({
        orderBy: { name: "asc" },
        take: 100,
        select: { id: true, name: true, slug: true },
      })
    : [];

  return (
    <>
      <AdminPageHeader
        label="Platform security"
        title="User management"
        description="Search accounts, assign staff roles, manage capabilities, suspend users, and revoke sessions. All changes are audited."
      />
      <SuperAdminUsersClient currentActorId={session.user.id} academies={academies} />
    </>
  );
}