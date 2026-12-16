import type { Metadata } from "next";
import { requireAcademyAdmin } from "@/lib/auth/guards";
import { getAcademyAdminWorkspaceData } from "@/modules/academy/academy-admin.service";
import {
  AcademyAdminPortalClient,
  type AcademyAdminWorkspacePayload,
} from "@/components/academy/AcademyAdminPortalClient";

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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{ctx.academy.name} — Operations Portal</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Manage your assigned academy’s students, batches, courses, instructors, live schedules, fees, certificates, and support.
        </p>
      </div>
      <AcademyAdminPortalClient initialData={initialData} />
    </div>
  );
}
