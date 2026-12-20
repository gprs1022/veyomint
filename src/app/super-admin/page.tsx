import type { Metadata } from "next";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { getSuperAdminOverviewData } from "@/modules/academy/super-admin.service";
import {
  SuperAdminPortalClient,
  type SuperAdminInitialData,
} from "@/components/academy/SuperAdminPortalClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Super Admin Platform Portal",
};

export default async function SuperAdminPage() {
  await requireSuperAdmin();
  const raw = await getSuperAdminOverviewData();

  const initialData: SuperAdminInitialData = {
    ...raw,
    academyAdmins: raw.academyAdmins.map((admin) => ({
      id: admin.id,
      name: admin.name,
      email: admin.email,
      isActive: admin.isActive,
      academyId: admin.staffAcademyId,
      academy: admin.staffAcademy,
    })),
    announcements: raw.announcements.map((a) => ({
      ...a,
      publishedAt: a.publishedAt.toISOString(),
      targetRole: a.targetRole ? String(a.targetRole) : null,
    })),
    auditLogs: raw.auditLogs.map((l) => ({
      ...l,
      createdAt: l.createdAt.toISOString(),
      actor: { email: l.actor.email, role: String(l.actor.role) },
    })),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Super Admin Platform Management</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Manage all academies, subscriptions, Academy Admin accounts, global announcements, and security logs.
        </p>
      </div>
      <SuperAdminPortalClient initialData={initialData} />
    </div>
  );
}
