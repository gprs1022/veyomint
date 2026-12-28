import type { Metadata } from "next";
import { requireAcademyAdmin } from "@/lib/auth/guards";
import { getAcademyAdminWorkspaceData } from "@/modules/academy/academy-admin.service";
import {
  AcademyAdminPortalClient,
  type AcademyAdminWorkspacePayload,
} from "@/components/academy/AcademyAdminPortalClient";
import { AdminPageHeader } from "@/components/admin/AdminDashboardUi";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Academy Admin Portal — Veyomint",
};

export default async function AcademyAdminPage() {
  const ctx = await requireAcademyAdmin();
  const raw = await getAcademyAdminWorkspaceData(ctx.academyId);

  const initialData: AcademyAdminWorkspacePayload = {
    ...raw,
    students: raw.students.map((s) => ({
      ...s,
      emailVerifiedAt: s.emailVerifiedAt ? s.emailVerifiedAt.toISOString() : null,
    })),
    sessions: raw.sessions.map((s) => ({
      ...s,
      startsAt: s.startsAt.toISOString(),
      status: String(s.status),
    })),
    announcements: raw.announcements.map((a) => ({
      ...a,
      publishedAt: a.publishedAt.toISOString(),
    })),
  };

  return (
    <>
      <AdminPageHeader
        label={ctx.academy.name}
        title="Academy operations"
        description="Students, batches, courses, instructors, live schedules, fees, certificates, and support."
      />
      <AcademyAdminPortalClient initialData={initialData} />
    </>
  );
}
