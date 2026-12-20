"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { formatMinorCurrency } from "@/modules/cms/cms.types";

type TabId = "overview" | "academies" | "admins" | "users" | "announcements";

interface ManageUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  customerRole: string | null;
  staffAcademyId: string | null;
  isActive: boolean;
  emailVerifiedAt: string | null;
  updatedAt: string;
  staffAcademy: { id: string; name: string; slug: string } | null;
  capabilities?: { capability: string; status: string; rejectionReason?: string | null }[];
  roleApplications?: { id: string; capability: string; status: string }[];
}

interface AcademyRow {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  status: "PENDING" | "ACTIVE" | "SUSPENDED" | "DEACTIVATED";
  planTier: string;
  subscriptionStatus: "TRIAL" | "ACTIVE" | "PAST_DUE" | "CANCELLED";
  _count: { users: number; courses: number; batches: number; enrollments: number };
}

interface AcademyAdminRow {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  academyId: string | null;
  academy: { id: string; name: string; slug: string; status: string } | null;
}

interface AnnouncementRow {
  id: string;
  title: string;
  body: string;
  targetRole: string | null;
  isPinned: boolean;
  publishedAt: string;
  academy: { id: string; name: string } | null;
}

interface AuditLogRow {
  id: string;
  action: string;
  targetType: string;
  targetId: string;
  createdAt: string;
  actor: { email: string; role: string };
  academy: { name: string } | null;
}

export interface SuperAdminInitialData {
  metrics: {
    totalAcademies: number;
    activeAcademies: number;
    totalStudents: number;
    totalCourses: number;
    activeEnrollments: number;
    totalRevenueMinor: number;
  };
  academies: AcademyRow[];
  academyAdmins: AcademyAdminRow[];
  announcements: AnnouncementRow[];
  auditLogs: AuditLogRow[];
}

const INPUT_CLASS =
  "mt-1 block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)] focus:outline-none";

function UserAccessControls({
  user,
  academies,
  disabled,
  onApply,
}: {
  user: ManageUserRow;
  academies: AcademyRow[];
  disabled: boolean;
  onApply: (
    user: ManageUserRow,
    role: "USER" | "ACADEMY_ADMIN" | "SUPER_ADMIN",
    staffAcademyId: string | null,
  ) => Promise<void>;
}) {
  const [role, setRole] = useState<"USER" | "ACADEMY_ADMIN" | "SUPER_ADMIN">(
    user.role as "USER" | "ACADEMY_ADMIN" | "SUPER_ADMIN",
  );
  const [academyId, setAcademyId] = useState(user.staffAcademyId ?? academies[0]?.id ?? "");

  return (
    <>
      <select
        value={role}
        onChange={(e) => setRole(e.target.value as typeof role)}
        className="rounded border border-[var(--border-medium)] bg-[var(--bg-surface)] px-2 py-1.5"
        aria-label={`Role for ${user.email}`}
      >
        <option value="USER">Personal (USER)</option>
        <option value="ACADEMY_ADMIN">Academy Admin</option>
        <option value="SUPER_ADMIN">Super Admin</option>
      </select>
      {role === "ACADEMY_ADMIN" && (
        <select
          value={academyId}
          onChange={(e) => setAcademyId(e.target.value)}
          className="rounded border border-[var(--border-medium)] bg-[var(--bg-surface)] px-2 py-1.5"
          aria-label={`Academy for ${user.email}`}
        >
          {academies.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      )}
      <button
        type="button"
        disabled={disabled}
        onClick={() =>
          void onApply(user, role, role === "ACADEMY_ADMIN" ? academyId : null)
        }
        className="rounded-lg border border-[var(--border-medium)] px-3 py-1.5 font-semibold hover:bg-[var(--bg-surface-hover)] disabled:opacity-50"
      >
        Apply access
      </button>
    </>
  );
}

export function SuperAdminPortalClient({
  initialData,
}: {
  initialData: SuperAdminInitialData;
}) {
  const router = useRouter();
  const [data, setData] = useState(initialData);
  const [tab, setTab] = useState<TabId>("overview");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [newAcademy, setNewAcademy] = useState({
    name: "",
    slug: "",
    tagline: "",
    planTier: "STARTER",
    status: "ACTIVE" as AcademyRow["status"],
  });

  const [newAdmin, setNewAdmin] = useState({
    name: "",
    email: "",
    password: "",
    academyId: initialData.academies[0]?.id ?? "",
  });

  const [newAnnouncement, setNewAnnouncement] = useState({
    title: "",
    body: "",
    academyId: "",
    isPinned: false,
  });

  const [userSearchEmail, setUserSearchEmail] = useState("");
  const [userResults, setUserResults] = useState<ManageUserRow[]>([]);
  const [accessReason, setAccessReason] = useState("");

  async function refreshOverview() {
    const res = await fetch("/api/super-admin/overview", { cache: "no-store" });
    const json = await res.json();
    if (res.ok && json.ok) {
      setData(json.data as SuperAdminInitialData);
    }
    router.refresh();
  }

  async function handleCreateAcademy(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/super-admin/academies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAcademy),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Failed to create academy.");
        return;
      }
      setFeedback(`Academy "${json.data.academy.name}" created.`);
      setNewAcademy({ name: "", slug: "", tagline: "", planTier: "STARTER", status: "ACTIVE" });
      await refreshOverview();
    } finally {
      setBusy(false);
    }
  }

  async function handleAcademyStatus(id: string, status: AcademyRow["status"]) {
    setError(null);
    setFeedback(null);
    const res = await fetch(`/api/super-admin/academies/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setError(json?.error?.message ?? "Failed to update academy.");
      return;
    }
    setFeedback(`Academy status updated to ${status}.`);
    await refreshOverview();
  }

  async function handleCreateAcademyAdmin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/super-admin/academy-admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAdmin),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        const msg = json?.error?.message ?? "Failed to create Academy Admin.";
        setError(msg);
        if (res.status === 409 || /already exists/i.test(msg)) {
          setUserSearchEmail(newAdmin.email);
          setTab("users");
        }
        return;
      }
      setFeedback(`Created Academy Admin account for ${json.data.academyAdmin.email}.`);
      setNewAdmin((prev) => ({ ...prev, name: "", email: "", password: "" }));
      await refreshOverview();
    } finally {
      setBusy(false);
    }
  }

  async function searchUsers() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/super-admin/users?email=${encodeURIComponent(userSearchEmail)}`,
        { cache: "no-store" },
      );
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "User search failed.");
        return;
      }
      const rows = (json.data.users as ManageUserRow[]).map((u) => ({
        ...u,
        updatedAt:
          typeof u.updatedAt === "string" ? u.updatedAt : new Date(u.updatedAt).toISOString(),
        emailVerifiedAt: u.emailVerifiedAt
          ? typeof u.emailVerifiedAt === "string"
            ? u.emailVerifiedAt
            : new Date(u.emailVerifiedAt).toISOString()
          : null,
      }));
      setUserResults(rows);
    } finally {
      setBusy(false);
    }
  }

  async function patchUserCapability(
    userId: string,
    capability: string,
    decision: "APPROVE" | "REJECT" | "REVOKE",
  ) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/super-admin/users/${userId}/capabilities`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ capability, decision }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Capability update failed.");
        return;
      }
      setFeedback(`Updated ${capability} for user.`);
      await searchUsers();
    } finally {
      setBusy(false);
    }
  }

  async function applyUserAccess(
    user: ManageUserRow,
    role: "USER" | "ACADEMY_ADMIN" | "SUPER_ADMIN",
    staffAcademyId: string | null,
  ) {
    if (accessReason.trim().length < 3) {
      setError("Enter a short reason for the access change.");
      return;
    }
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch(`/api/super-admin/users/${user.id}/access`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          staffAcademyId,
          reason: accessReason.trim(),
          expectedUpdatedAt: user.updatedAt,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Access update failed.");
        return;
      }
      setFeedback(`Updated access for ${user.email}.`);
      setAccessReason("");
      await searchUsers();
      await refreshOverview();
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleAdminActive(admin: AcademyAdminRow) {
    setError(null);
    setFeedback(null);
    const res = await fetch(`/api/super-admin/academy-admins/${admin.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !admin.isActive }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setError(json?.error?.message ?? "Unable to update admin state.");
      return;
    }
    setFeedback(`${admin.email} is now ${admin.isActive ? "suspended" : "active"}.`);
    await refreshOverview();
  }

  async function handlePublishAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/super-admin/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newAnnouncement.title,
          body: newAnnouncement.body,
          isPinned: newAnnouncement.isPinned,
          academyId: newAnnouncement.academyId || null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Failed to post announcement.");
        return;
      }
      setFeedback("Announcement published.");
      setNewAnnouncement({ title: "", body: "", academyId: "", isPinned: false });
      await refreshOverview();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div role="status" className="rounded-xl border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] p-3 text-sm text-[var(--accent-creative-ink)]">
          {feedback}
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-[var(--text-primary)]">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: "Academies", value: `${data.metrics.activeAcademies} / ${data.metrics.totalAcademies}` },
          { label: "Total Students", value: String(data.metrics.totalStudents) },
          { label: "Total Courses", value: String(data.metrics.totalCourses) },
          { label: "Active Enrollments", value: String(data.metrics.activeEnrollments) },
          { label: "Platform Revenue", value: formatMinorCurrency(data.metrics.totalRevenueMinor, "INR") },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <p className="text-[11px] font-medium uppercase text-[var(--text-muted)]">{card.label}</p>
            <p className="mt-1 font-[var(--font-jetbrains-mono)] text-xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3">
        {(
          [
            { id: "overview", label: "Platform Overview & Audit" },
            { id: "academies", label: "Academies & Subscriptions" },
            { id: "admins", label: "Academy Admins" },
            { id: "users", label: "Manage access" },
            { id: "announcements", label: "Announcements" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              tab === item.id
                ? "bg-[var(--accent-creative)] text-[var(--text-inverse)]"
                : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-base font-bold">Registered Academies Summary</h2>
            <div className="mt-4 space-y-2.5 text-xs">
              {data.academies.map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-3">
                  <div>
                    <p className="font-bold text-[var(--text-primary)]">{a.name}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {a._count.courses} courses • {a._count.batches} batches • {a._count.enrollments} enrollments
                    </p>
                  </div>
                  <span className="rounded-full bg-[var(--accent-tech-bg)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--accent-tech-ink)]">
                    {a.status}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-base font-bold">Security &amp; Activity Logs</h2>
            <div className="mt-4 max-h-80 space-y-2 overflow-y-auto text-xs">
              {data.auditLogs.map((log) => (
                <div key={log.id} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--accent-tech-ink)]">{log.action}</span>
                    <span
                      suppressHydrationWarning
                      className="text-[10px] text-[var(--text-muted)]"
                    >
                      {new Intl.DateTimeFormat("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "Asia/Kolkata",
                      }).format(new Date(log.createdAt))}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    {log.actor.email} ({log.actor.role}) • {log.targetType}
                    {log.academy ? ` • ${log.academy.name}` : ""}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === "academies" && (
        <div className="grid gap-6 lg:grid-cols-5">
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-2">
            <h2 className="text-base font-bold">Create Academy</h2>
            <form onSubmit={handleCreateAcademy} className="mt-4 space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-[var(--text-secondary)]">Academy Name</label>
                <input
                  type="text"
                  required
                  value={newAcademy.name}
                  onChange={(e) => setNewAcademy((p) => ({ ...p, name: e.target.value }))}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[var(--text-secondary)]">Slug</label>
                <input
                  type="text"
                  required
                  placeholder="partner-academy"
                  value={newAcademy.slug}
                  onChange={(e) => setNewAcademy((p) => ({ ...p, slug: e.target.value.toLowerCase() }))}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[var(--text-secondary)]">Tagline</label>
                <input
                  type="text"
                  value={newAcademy.tagline}
                  onChange={(e) => setNewAcademy((p) => ({ ...p, tagline: e.target.value }))}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-[var(--text-secondary)]">Plan Tier</label>
                  <select
                    value={newAcademy.planTier}
                    onChange={(e) => setNewAcademy((p) => ({ ...p, planTier: e.target.value }))}
                    className={INPUT_CLASS}
                  >
                    <option value="STARTER">STARTER</option>
                    <option value="PRO">PRO</option>
                    <option value="ENTERPRISE">ENTERPRISE</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[var(--text-secondary)]">Status</label>
                  <select
                    value={newAcademy.status}
                    onChange={(e) => setNewAcademy((p) => ({ ...p, status: e.target.value as AcademyRow["status"] }))}
                    className={INPUT_CLASS}
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="PENDING">PENDING</option>
                  </select>
                </div>
              </div>
              <button type="submit" disabled={busy} className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] disabled:opacity-50">
                {busy ? "Creating..." : "Create Academy"}
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-3">
            <h2 className="text-base font-bold">Manage Academies</h2>
            <div className="mt-4 space-y-3 text-xs">
              {data.academies.map((a) => (
                <div key={a.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold">{a.name}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        /{a.slug} • {a.planTier} ({a.subscriptionStatus})
                      </p>
                    </div>
                    <select
                      aria-label={`Status for ${a.name}`}
                      value={a.status}
                      onChange={(e) => void handleAcademyStatus(a.id, e.target.value as AcademyRow["status"])}
                      className="rounded border border-[var(--border-medium)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs"
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="SUSPENDED">SUSPENDED</option>
                      <option value="DEACTIVATED">DEACTIVATED</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === "admins" && (
        <div className="grid gap-6 lg:grid-cols-5">
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-2">
            <h2 className="text-base font-bold">Create Academy Admin</h2>
            <form onSubmit={handleCreateAcademyAdmin} autoComplete="off" className="mt-4 space-y-3">
              <div>
                <label htmlFor="new-admin-name" className="block text-[11px] font-medium text-[var(--text-secondary)]">Full Name</label>
                <input id="new-admin-name" name="newAdminName" type="text" autoComplete="off" required value={newAdmin.name} onChange={(e) => setNewAdmin((p) => ({ ...p, name: e.target.value }))} className={INPUT_CLASS} />
              </div>
              <div>
                <label htmlFor="new-admin-email" className="block text-[11px] font-medium text-[var(--text-secondary)]">Email</label>
                <input id="new-admin-email" name="newAdminEmail" type="email" autoComplete="off" required value={newAdmin.email} onChange={(e) => setNewAdmin((p) => ({ ...p, email: e.target.value }))} className={INPUT_CLASS} />
              </div>
              <div>
                <label htmlFor="new-admin-password" className="block text-[11px] font-medium text-[var(--text-secondary)]">Initial Password</label>
                <input id="new-admin-password" name="newAdminPassword" type="password" autoComplete="new-password" required minLength={8} value={newAdmin.password} onChange={(e) => setNewAdmin((p) => ({ ...p, password: e.target.value }))} className={INPUT_CLASS} />
              </div>
              <div>
                <label htmlFor="new-admin-academy" className="block text-[11px] font-medium text-[var(--text-secondary)]">Assigned Academy</label>
                <select id="new-admin-academy" name="newAdminAcademy" required value={newAdmin.academyId} onChange={(e) => setNewAdmin((p) => ({ ...p, academyId: e.target.value }))} className={INPUT_CLASS}>
                  {data.academies.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>
              <button type="submit" disabled={busy} className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] disabled:opacity-50">
                Create Academy Admin
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-3">
            <h2 className="text-base font-bold">Academy Admin Accounts</h2>
            {data.academyAdmins.length === 0 ? (
              <p className="mt-4 text-xs text-[var(--text-muted)]">No Academy Admin accounts created yet.</p>
            ) : (
              <div className="mt-4 space-y-2.5 text-xs">
                {data.academyAdmins.map((admin) => (
                  <div key={admin.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-3">
                    <div>
                      <p className="font-bold">{admin.name} ({admin.email})</p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Academy: {admin.academy?.name ?? "Unassigned"} • {admin.isActive ? "Active" : "Suspended"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleToggleAdminActive(admin)}
                      className="rounded-lg border border-[var(--border-medium)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-surface-hover)]"
                    >
                      {admin.isActive ? "Suspend" : "Activate"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {tab === "users" && (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <h2 className="text-base font-bold">Search accounts &amp; manage access</h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Find a verified account by email. Use this when Create Admin reports a duplicate email.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <input
              type="email"
              value={userSearchEmail}
              onChange={(e) => setUserSearchEmail(e.target.value)}
              placeholder="email@example.com"
              className={`${INPUT_CLASS} max-w-md flex-1`}
            />
            <button
              type="button"
              disabled={busy || userSearchEmail.trim().length < 3}
              onClick={() => void searchUsers()}
              className="rounded-lg bg-[var(--accent-tech)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] disabled:opacity-50"
            >
              Search
            </button>
          </div>
          <div className="mt-4">
            <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
              Reason (required for each change)
            </label>
            <input
              type="text"
              value={accessReason}
              onChange={(e) => setAccessReason(e.target.value)}
              className={INPUT_CLASS}
              placeholder="e.g. Promote to Academy B admin"
            />
          </div>
          <div className="mt-6 space-y-4">
            {userResults.map((user) => (
              <div
                key={user.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-4 text-xs"
              >
                <p className="font-bold text-[var(--text-primary)]">
                  {user.name} — {user.email}
                </p>
                <p className="mt-1 text-[var(--text-muted)]">
                  Role: {user.role}
                  {user.customerRole ? ` • Interest: ${user.customerRole}` : ""}
                  {user.staffAcademy ? ` • Staff: ${user.staffAcademy.name}` : ""}
                  {!user.isActive ? " • Suspended" : ""}
                </p>
                {user.capabilities && user.capabilities.length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {user.capabilities.map((c) => (
                      <li
                        key={c.capability}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-2 py-0.5 text-[10px]"
                      >
                        {c.capability}: {c.status}
                        {c.status === "PENDING" && (
                          <>
                            <button
                              type="button"
                              disabled={busy}
                              className="text-[var(--accent-creative-ink)] hover:underline"
                              onClick={() => void patchUserCapability(user.id, c.capability, "APPROVE")}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              className="text-red-600 hover:underline"
                              onClick={() => void patchUserCapability(user.id, c.capability, "REJECT")}
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-3 flex flex-wrap items-end gap-2">
                  <UserAccessControls
                    academies={data.academies}
                    user={user}
                    disabled={busy}
                    onApply={applyUserAccess}
                  />
                </div>
              </div>
            ))}
            {userResults.length === 0 && userSearchEmail.length >= 3 && (
              <p className="text-[var(--text-muted)]">Run search to load accounts.</p>
            )}
          </div>
        </section>
      )}

      {tab === "announcements" && (
        <div className="grid gap-6 lg:grid-cols-5">
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-2">
            <h2 className="text-base font-bold">Post Platform / Academy Announcement</h2>
            <form onSubmit={handlePublishAnnouncement} className="mt-4 space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-[var(--text-secondary)]">Title</label>
                <input type="text" required value={newAnnouncement.title} onChange={(e) => setNewAnnouncement((p) => ({ ...p, title: e.target.value }))} className={INPUT_CLASS} />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[var(--text-secondary)]">Target Scope</label>
                <select value={newAnnouncement.academyId} onChange={(e) => setNewAnnouncement((p) => ({ ...p, academyId: e.target.value }))} className={INPUT_CLASS}>
                  <option value="">All Academies (Platform-Wide)</option>
                  {data.academies.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[var(--text-secondary)]">Message</label>
                <textarea rows={4} required value={newAnnouncement.body} onChange={(e) => setNewAnnouncement((p) => ({ ...p, body: e.target.value }))} className={INPUT_CLASS} />
              </div>
              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <input type="checkbox" checked={newAnnouncement.isPinned} onChange={(e) => setNewAnnouncement((p) => ({ ...p, isPinned: e.target.checked }))} />
                Pin announcement to top
              </label>
              <button type="submit" disabled={busy} className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] disabled:opacity-50">
                Publish Announcement
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-3">
            <h2 className="text-base font-bold">Recent Announcements</h2>
            <div className="mt-4 space-y-3 text-xs">
              {data.announcements.map((a) => (
                <div key={a.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold">{a.title}</p>
                    <span className="rounded-full bg-[var(--accent-tech-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-tech-ink)]">
                      {a.academy?.name ?? "Platform-Wide"}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[var(--text-secondary)]">{a.body}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
