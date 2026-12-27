"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Download } from "lucide-react";
import { formatMinorCurrency } from "@/modules/cms/cms.types";

type TabId = "overview" | "students" | "batches" | "lms" | "operations";

export interface AcademyAdminWorkspacePayload {
  academy: {
    id: string;
    slug: string;
    name: string;
    tagline: string | null;
    logoUrl: string | null;
    status: string;
    planTier: string;
    subscriptionStatus: string;
  } | null;
  metrics: {
    studentCount: number;
    courseCount: number;
    batchCount: number;
    activeEnrollments: number;
    openTickets: number;
    paidRevenueMinor: number;
  };
  students: Array<{
    id: string;
    name: string;
    email: string;
    phone: string | null;
    isActive: boolean;
    emailVerifiedAt: string | null;
    _count: { enrollments: number };
  }>;
  courses: Array<{
    id: string;
    slug: string;
    title: string;
    priceMinor: number;
    currency: string;
    scheduleSummary: string;
    instructorName: string;
    status: string;
    isEnrollmentOpen: boolean;
  }>;
  batches: Array<{
    id: string;
    courseId: string;
    name: string;
    code: string;
    scheduleSummary: string | null;
    whatsappInviteUrl: string | null;
    telegramInviteUrl: string | null;
    isEnrollmentOpen: boolean;
    course: { title: string; slug: string };
    teacher: { id: string; name: string } | null;
    _count: { enrollments: number };
  }>;
  teachers: Array<{
    id: string;
    name: string;
    email: string | null;
    specialization: string | null;
    isActive: boolean;
  }>;
  enrollments: Array<{
    id: string;
    status: string;
    source: string;
    user: { id: string; name: string; email: string };
    course: { id: string; title: string };
    batch: { id: string; name: string; code: string } | null;
  }>;
  sessions: Array<{
    id: string;
    title: string;
    startsAt: string;
    status: string;
    course: { id: string; title: string };
    batch: { id: string; name: string } | null;
  }>;
  materials: Array<{
    id: string;
    title: string;
    kind: string;
    resourceUrl: string;
    course: { title: string };
  }>;
  assignments: Array<{
    id: string;
    title: string;
    maxScore: number;
    course: { title: string };
    submissions: Array<{
      id: string;
      submissionUrl: string;
      score: number | null;
      status: string;
      user: { name: string; email: string };
    }>;
  }>;
  invoices: Array<{
    id: string;
    invoiceNumber: string;
    title: string;
    amountMinor: number;
    currency: string;
    status: string;
    user: { name: string; email: string };
  }>;
  announcements: Array<{
    id: string;
    title: string;
    body: string;
    publishedAt: string;
  }>;
  tickets: Array<{
    id: string;
    subject: string;
    message: string;
    status: string;
    adminReply: string | null;
    user: { name: string; email: string };
  }>;
  certificates: Array<{
    id: string;
    certificateCode: string;
    recipientName: string;
    courseTitle: string;
  }>;
}

const INPUT_CLASS =
  "mt-1 block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)] focus:outline-none";

export function AcademyAdminPortalClient({
  initialData,
}: {
  initialData: AcademyAdminWorkspacePayload;
}) {
  const router = useRouter();
  const [data, setData] = useState(initialData);
  const [tab, setTab] = useState<TabId>("overview");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: initialData.academy?.name ?? "",
    tagline: initialData.academy?.tagline ?? "",
    logoUrl: initialData.academy?.logoUrl ?? "",
  });

  const [studentForm, setStudentForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    courseId: initialData.courses[0]?.id ?? "",
  });

  const [enrollForm, setEnrollForm] = useState({
    userId: initialData.students[0]?.id ?? "",
    courseId: initialData.courses[0]?.id ?? "",
    batchId: initialData.batches[0]?.id ?? "",
  });

  const [batchForm, setBatchForm] = useState({
    courseId: initialData.courses[0]?.id ?? "",
    teacherId: initialData.teachers[0]?.id ?? "",
    name: "",
    code: "",
    scheduleSummary: "",
    whatsappInviteUrl: "",
    telegramInviteUrl: "",
  });

  const [editingBatchId, setEditingBatchId] = useState<string | null>(null);
  const [editBatchForm, setEditBatchForm] = useState({
    id: "",
    courseId: "",
    teacherId: "",
    name: "",
    code: "",
    scheduleSummary: "",
    whatsappInviteUrl: "",
    telegramInviteUrl: "",
    isEnrollmentOpen: true,
  });

  const [teacherForm, setTeacherForm] = useState({
    name: "",
    email: "",
    specialization: "",
  });

  const [sessionForm, setSessionForm] = useState({
    courseId: initialData.courses[0]?.id ?? "",
    batchId: initialData.batches[0]?.id ?? "",
    title: "",
    startsAt: "",
    meetingUrl: "",
  });

  const [materialForm, setMaterialForm] = useState({
    courseId: initialData.courses[0]?.id ?? "",
    title: "",
    kind: "DOCUMENT" as "VIDEO" | "DOCUMENT" | "RESOURCE",
    resourceUrl: "",
  });

  const [assignmentForm, setAssignmentForm] = useState({
    courseId: initialData.courses[0]?.id ?? "",
    title: "",
    description: "",
    maxScore: 100,
  });

  const [certForm, setCertForm] = useState({
    userId: initialData.students[0]?.id ?? "",
    courseId: initialData.courses[0]?.id ?? "",
  });

  const [invoiceForm, setInvoiceForm] = useState({
    userId: initialData.students[0]?.id ?? "",
    courseId: initialData.courses[0]?.id ?? "",
    title: "",
    amountMinor: 199900,
  });

  const [announceForm, setAnnounceForm] = useState({ title: "", body: "" });
  const [ticketReplies, setTicketReplies] = useState<Record<string, string>>({});

  async function refresh() {
    const res = await fetch("/api/academy-admin/overview", { cache: "no-store" });
    const json = await res.json();
    if (res.ok && json.ok) {
      setData(json.data as AcademyAdminWorkspacePayload);
    }
    router.refresh();
  }

  async function callApi(url: string, method: string, body: unknown, msg: string) {
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Operation failed.");
        return false;
      }
      setFeedback(msg);
      await refresh();
      return true;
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

      {/* Metrics Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: "Students", value: String(data.metrics.studentCount) },
          { label: "Courses", value: String(data.metrics.courseCount) },
          { label: "Active Batches", value: String(data.metrics.batchCount) },
          { label: "Enrollments", value: String(data.metrics.activeEnrollments) },
          { label: "Academy Revenue", value: formatMinorCurrency(data.metrics.paidRevenueMinor, "INR") },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <p className="text-[11px] uppercase text-[var(--text-muted)]">{card.label}</p>
            <p className="mt-1 font-[var(--font-jetbrains-mono)] text-xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs & Export */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "overview", label: "Overview & Branding" },
              { id: "students", label: "Students & Assignments" },
              { id: "batches", label: "Batches, Teachers & Classes" },
              { id: "lms", label: "Materials & Certificates" },
              { id: "operations", label: "Fees, Notices & Support" },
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

        <a
          href="/api/academy-admin/reports"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-surface-hover)]"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Export Enrollments CSV
        </a>
      </div>

      {tab === "overview" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-base font-bold">Academy Profile &amp; Branding</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void callApi("/api/academy-admin/overview", "PATCH", profileForm, "Academy profile updated.");
              }}
              className="mt-4 space-y-3"
            >
              <div>
                <label className="block text-[11px] font-medium text-[var(--text-secondary)]">Academy Name</label>
                <input type="text" required value={profileForm.name} onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))} className={INPUT_CLASS} />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[var(--text-secondary)]">Tagline</label>
                <input type="text" value={profileForm.tagline} onChange={(e) => setProfileForm((p) => ({ ...p, tagline: e.target.value }))} className={INPUT_CLASS} />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[var(--text-secondary)]">Logo Path / URL</label>
                <input type="text" value={profileForm.logoUrl} onChange={(e) => setProfileForm((p) => ({ ...p, logoUrl: e.target.value }))} className={INPUT_CLASS} />
              </div>
              <button type="submit" disabled={busy} className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] disabled:opacity-50">
                Save Academy Branding
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-base font-bold">Courses in {data.academy?.name}</h2>
            <div className="mt-4 space-y-2.5 text-xs">
              {data.courses.map((c) => (
                <div key={c.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-3">
                  <p className="font-bold">{c.title}</p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                    {formatMinorCurrency(c.priceMinor, c.currency)} • {c.scheduleSummary} • {c.status}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === "students" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div>
              <h2 className="text-base font-bold">Register Student in Academy</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await callApi("/api/academy-admin/students", "POST", studentForm, "Student registered and verified.");
                  if (ok) setStudentForm((p) => ({ ...p, name: "", email: "", phone: "", password: "" }));
                }}
                className="mt-3 grid gap-2.5 sm:grid-cols-2"
              >
                <input type="text" required placeholder="Student Name" value={studentForm.name} onChange={(e) => setStudentForm((p) => ({ ...p, name: e.target.value }))} className={INPUT_CLASS} />
                <input type="email" required placeholder="Email" value={studentForm.email} onChange={(e) => setStudentForm((p) => ({ ...p, email: e.target.value }))} className={INPUT_CLASS} />
                <input type="text" placeholder="Phone (optional)" value={studentForm.phone} onChange={(e) => setStudentForm((p) => ({ ...p, phone: e.target.value }))} className={INPUT_CLASS} />
                <input type="password" required minLength={8} placeholder="Initial Password (min 8)" value={studentForm.password} onChange={(e) => setStudentForm((p) => ({ ...p, password: e.target.value }))} className={INPUT_CLASS} />
                <select value={studentForm.courseId} onChange={(e) => setStudentForm((p) => ({ ...p, courseId: e.target.value }))} className={`${INPUT_CLASS} sm:col-span-2`}>
                  <option value="">Register without immediate course</option>
                  {data.courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
                <button type="submit" disabled={busy} className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] sm:col-span-2">
                  Register Student
                </button>
              </form>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-4">
              <h3 className="text-sm font-bold">Assign Student to Course &amp; Batch</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void callApi("/api/academy-admin/academics", "POST", { action: "ASSIGN_ENROLLMENT", data: { ...enrollForm, action: "GRANT", reason: "Academy Admin Assignment" } }, "Student assigned to course & batch.");
                }}
                className="mt-3 space-y-2.5"
              >
                <select value={enrollForm.userId} onChange={(e) => setEnrollForm((p) => ({ ...p, userId: e.target.value }))} className={INPUT_CLASS}>
                  {data.students.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
                  ))}
                </select>
                <select value={enrollForm.courseId} onChange={(e) => setEnrollForm((p) => ({ ...p, courseId: e.target.value }))} className={INPUT_CLASS}>
                  {data.courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
                <select value={enrollForm.batchId} onChange={(e) => setEnrollForm((p) => ({ ...p, batchId: e.target.value }))} className={INPUT_CLASS}>
                  <option value="">Default Course Cohort</option>
                  {data.batches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name} ({b.course.title})</option>
                  ))}
                </select>
                <button type="submit" disabled={busy} className="rounded-lg bg-[var(--accent-tech)] px-4 py-2 text-xs font-semibold text-[var(--bg-canvas)]">
                  Assign Enrollment &amp; Batch
                </button>
              </form>
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-base font-bold">Academy Students Directory</h2>
            <div className="mt-4 max-h-[500px] space-y-2.5 overflow-y-auto text-xs">
              {data.students.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-3">
                  <div>
                    <p className="font-bold">{s.name} ({s.email})</p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {s._count.enrollments} enrollments • {s.isActive ? "Active" : "Suspended"} • {s.emailVerifiedAt ? "Verified" : "Unverified"}
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    {!s.emailVerifiedAt && (
                      <button
                        type="button"
                        onClick={() => void callApi("/api/academy-admin/students", "PATCH", { studentId: s.id, emailVerified: true }, `Verified ${s.email}.`)}
                        className="rounded border border-[var(--border-medium)] px-2 py-1 text-[11px]"
                      >
                        Approve
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void callApi("/api/academy-admin/students", "PATCH", { studentId: s.id, isActive: !s.isActive }, `${s.name} ${s.isActive ? "suspended" : "activated"}.`)}
                      className="rounded border border-[var(--border-medium)] px-2 py-1 text-[11px]"
                    >
                      {s.isActive ? "Suspend" : "Activate"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === "batches" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div>
              <h2 className="text-base font-bold">Create Cohort Batch (With Community Links)</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await callApi("/api/academy-admin/academics", "POST", { action: "CREATE_BATCH", data: { ...batchForm, teacherId: batchForm.teacherId || null } }, "Cohort batch created.");
                  if (ok) setBatchForm((p) => ({ ...p, name: "", code: "", whatsappInviteUrl: "", telegramInviteUrl: "" }));
                }}
                className="mt-3 grid gap-2.5 sm:grid-cols-2"
              >
                <select value={batchForm.courseId} onChange={(e) => setBatchForm((p) => ({ ...p, courseId: e.target.value }))} className={INPUT_CLASS}>
                  {data.courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
                <select value={batchForm.teacherId} onChange={(e) => setBatchForm((p) => ({ ...p, teacherId: e.target.value }))} className={INPUT_CLASS}>
                  <option value="">Assign Teacher (Optional)</option>
                  {data.teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                <input type="text" required placeholder="Batch Name (e.g. January 2027 Cohort)" value={batchForm.name} onChange={(e) => setBatchForm((p) => ({ ...p, name: e.target.value }))} className={INPUT_CLASS} />
                <input type="text" required placeholder="Batch Code (e.g. jan-2027-a)" value={batchForm.code} onChange={(e) => setBatchForm((p) => ({ ...p, code: e.target.value.toLowerCase() }))} className={INPUT_CLASS} />
                <input type="text" placeholder="Schedule Summary (Mon-Fri 7 PM)" value={batchForm.scheduleSummary} onChange={(e) => setBatchForm((p) => ({ ...p, scheduleSummary: e.target.value }))} className={`${INPUT_CLASS} sm:col-span-2`} />
                <input type="url" placeholder="Batch WhatsApp Invite URL" value={batchForm.whatsappInviteUrl} onChange={(e) => setBatchForm((p) => ({ ...p, whatsappInviteUrl: e.target.value }))} className={INPUT_CLASS} />
                <input type="url" placeholder="Batch Telegram Invite URL" value={batchForm.telegramInviteUrl} onChange={(e) => setBatchForm((p) => ({ ...p, telegramInviteUrl: e.target.value }))} className={INPUT_CLASS} />
                <button type="submit" disabled={busy} className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] sm:col-span-2">
                  Create Batch
                </button>
              </form>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-4">
              <h3 className="text-sm font-bold">Add Instructor Resource (Non-Auth Teacher)</h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await callApi("/api/academy-admin/academics", "POST", { action: "CREATE_TEACHER", data: teacherForm }, "Instructor resource created.");
                  if (ok) setTeacherForm({ name: "", email: "", specialization: "" });
                }}
                className="mt-3 grid gap-2.5 sm:grid-cols-2"
              >
                <input type="text" required placeholder="Instructor Name" value={teacherForm.name} onChange={(e) => setTeacherForm((p) => ({ ...p, name: e.target.value }))} className={INPUT_CLASS} />
                <input type="email" placeholder="Contact Email" value={teacherForm.email} onChange={(e) => setTeacherForm((p) => ({ ...p, email: e.target.value }))} className={INPUT_CLASS} />
                <input type="text" placeholder="Specialization" value={teacherForm.specialization} onChange={(e) => setTeacherForm((p) => ({ ...p, specialization: e.target.value }))} className={`${INPUT_CLASS} sm:col-span-2`} />
                <button type="submit" disabled={busy} className="rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-semibold sm:col-span-2">
                  Add Teacher Resource
                </button>
              </form>
            </div>
          </section>

          <section className="space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div>
              <h2 className="text-base font-bold">Schedule Live Class Session</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await callApi("/api/academy-admin/academics", "POST", { action: "CREATE_SESSION", data: { ...sessionForm, batchId: sessionForm.batchId || null } }, "Class session scheduled.");
                  if (ok) setSessionForm((p) => ({ ...p, title: "", meetingUrl: "" }));
                }}
                className="mt-3 grid gap-2.5 sm:grid-cols-2"
              >
                <select value={sessionForm.courseId} onChange={(e) => setSessionForm((p) => ({ ...p, courseId: e.target.value }))} className={INPUT_CLASS}>
                  {data.courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
                <select value={sessionForm.batchId} onChange={(e) => setSessionForm((p) => ({ ...p, batchId: e.target.value }))} className={INPUT_CLASS}>
                  <option value="">All Batches</option>
                  {data.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
                <input type="text" required placeholder="Session Title" value={sessionForm.title} onChange={(e) => setSessionForm((p) => ({ ...p, title: e.target.value }))} className={INPUT_CLASS} />
                <input type="datetime-local" required value={sessionForm.startsAt} onChange={(e) => setSessionForm((p) => ({ ...p, startsAt: e.target.value }))} className={INPUT_CLASS} />
                <input type="url" placeholder="Meeting URL (Google Meet / Zoom)" value={sessionForm.meetingUrl} onChange={(e) => setSessionForm((p) => ({ ...p, meetingUrl: e.target.value }))} className={`${INPUT_CLASS} sm:col-span-2`} />
                <button type="submit" disabled={busy} className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] sm:col-span-2">
                  Publish Class Session
                </button>
              </form>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-4">
              <h3 className="text-sm font-bold">Active Batches ({data.batches.length})</h3>
              <div className="mt-3 max-h-96 space-y-2 overflow-y-auto text-xs">
                {data.batches.map((b) =>
                  editingBatchId === b.id ? (
                    <form
                      key={b.id}
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const ok = await callApi(
                          "/api/academy-admin/academics",
                          "POST",
                          {
                            action: "UPDATE_BATCH",
                            data: {
                              ...editBatchForm,
                              teacherId: editBatchForm.teacherId || null,
                            },
                          },
                          "Batch updated.",
                        );
                        if (ok) setEditingBatchId(null);
                      }}
                      className="space-y-2 rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)]/80 p-3"
                    >
                      <div className="grid gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          required
                          aria-label="Batch Name"
                          placeholder="Batch Name"
                          value={editBatchForm.name}
                          onChange={(e) => setEditBatchForm((p) => ({ ...p, name: e.target.value }))}
                          className={INPUT_CLASS}
                        />
                        <input
                          type="text"
                          required
                          aria-label="Batch Code"
                          placeholder="Batch Code"
                          value={editBatchForm.code}
                          onChange={(e) => setEditBatchForm((p) => ({ ...p, code: e.target.value.toLowerCase() }))}
                          className={INPUT_CLASS}
                        />
                        <select
                          aria-label="Assign Teacher"
                          value={editBatchForm.teacherId}
                          onChange={(e) => setEditBatchForm((p) => ({ ...p, teacherId: e.target.value }))}
                          className={INPUT_CLASS}
                        >
                          <option value="">No Teacher Assigned</option>
                          {data.teachers.map((t) => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </select>
                        <input
                          type="text"
                          aria-label="Schedule Summary"
                          placeholder="Schedule Summary"
                          value={editBatchForm.scheduleSummary}
                          onChange={(e) => setEditBatchForm((p) => ({ ...p, scheduleSummary: e.target.value }))}
                          className={INPUT_CLASS}
                        />
                        <input
                          type="url"
                          aria-label="Batch WhatsApp Invite URL"
                          placeholder="WhatsApp Invite URL"
                          value={editBatchForm.whatsappInviteUrl}
                          onChange={(e) => setEditBatchForm((p) => ({ ...p, whatsappInviteUrl: e.target.value }))}
                          className={INPUT_CLASS}
                        />
                        <input
                          type="url"
                          aria-label="Batch Telegram Invite URL"
                          placeholder="Telegram Invite URL"
                          value={editBatchForm.telegramInviteUrl}
                          onChange={(e) => setEditBatchForm((p) => ({ ...p, telegramInviteUrl: e.target.value }))}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <label className="flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
                        <input
                          type="checkbox"
                          checked={editBatchForm.isEnrollmentOpen}
                          onChange={(e) => setEditBatchForm((p) => ({ ...p, isEnrollmentOpen: e.target.checked }))}
                        />
                        Enrollment Open
                      </label>
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          disabled={busy}
                          className="rounded-lg bg-[var(--accent-creative)] px-3 py-1.5 text-[11px] font-semibold text-[var(--text-inverse)]"
                        >
                          Save Changes
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingBatchId(null)}
                          className="rounded-lg border border-[var(--border-medium)] px-3 py-1.5 text-[11px]"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div key={b.id} className="flex items-start justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-2.5">
                      <div>
                        <p className="font-bold">{b.name} ({b.code})</p>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {b.course.title} • {b._count.enrollments} enrolled{b.teacher ? ` • ${b.teacher.name}` : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingBatchId(b.id);
                          setEditBatchForm({
                            id: b.id,
                            courseId: b.courseId,
                            teacherId: b.teacher?.id ?? "",
                            name: b.name,
                            code: b.code,
                            scheduleSummary: b.scheduleSummary ?? "",
                            whatsappInviteUrl: b.whatsappInviteUrl ?? "",
                            telegramInviteUrl: b.telegramInviteUrl ?? "",
                            isEnrollmentOpen: b.isEnrollmentOpen,
                          });
                        }}
                        className="shrink-0 rounded border border-[var(--border-medium)] px-2.5 py-1 text-[11px] font-medium hover:bg-[var(--bg-surface-hover)]"
                      >
                        Edit
                      </button>
                    </div>
                  ),
                )}
              </div>
            </div>
          </section>
        </div>
      )}

      {tab === "lms" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div>
              <h2 className="text-base font-bold">Add Study Material</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await callApi("/api/academy-admin/lms", "POST", { action: "CREATE_MATERIAL", data: materialForm }, "Study material added.");
                  if (ok) setMaterialForm((p) => ({ ...p, title: "", resourceUrl: "" }));
                }}
                className="mt-3 space-y-2.5"
              >
                <select value={materialForm.courseId} onChange={(e) => setMaterialForm((p) => ({ ...p, courseId: e.target.value }))} className={INPUT_CLASS}>
                  {data.courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" required placeholder="Material Title" value={materialForm.title} onChange={(e) => setMaterialForm((p) => ({ ...p, title: e.target.value }))} className={INPUT_CLASS} />
                  <select value={materialForm.kind} onChange={(e) => setMaterialForm((p) => ({ ...p, kind: e.target.value as "VIDEO" | "DOCUMENT" | "RESOURCE" }))} className={INPUT_CLASS}>
                    <option value="DOCUMENT">DOCUMENT</option>
                    <option value="VIDEO">VIDEO</option>
                    <option value="RESOURCE">RESOURCE</option>
                  </select>
                </div>
                <input type="url" required placeholder="https://... Material Link" value={materialForm.resourceUrl} onChange={(e) => setMaterialForm((p) => ({ ...p, resourceUrl: e.target.value }))} className={INPUT_CLASS} />
                <button type="submit" disabled={busy} className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)]">
                  Publish Study Material
                </button>
              </form>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-4">
              <h3 className="text-sm font-bold">Create Assignment</h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await callApi("/api/academy-admin/lms", "POST", { action: "CREATE_ASSIGNMENT", data: assignmentForm }, "Assignment created.");
                  if (ok) setAssignmentForm((p) => ({ ...p, title: "", description: "" }));
                }}
                className="mt-3 space-y-2.5"
              >
                <select value={assignmentForm.courseId} onChange={(e) => setAssignmentForm((p) => ({ ...p, courseId: e.target.value }))} className={INPUT_CLASS}>
                  {data.courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
                <input type="text" required placeholder="Assignment Title" value={assignmentForm.title} onChange={(e) => setAssignmentForm((p) => ({ ...p, title: e.target.value }))} className={INPUT_CLASS} />
                <textarea rows={2} required placeholder="Instructions..." value={assignmentForm.description} onChange={(e) => setAssignmentForm((p) => ({ ...p, description: e.target.value }))} className={INPUT_CLASS} />
                <button type="submit" disabled={busy} className="rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-semibold">
                  Create Assignment
                </button>
              </form>
            </div>
          </section>

          <section className="space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div>
              <h2 className="text-base font-bold">Issue Completion Certificate</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void callApi("/api/academy-admin/lms", "POST", { action: "ISSUE_CERTIFICATE", data: certForm }, "Certificate issued & verifiable publicly.");
                }}
                className="mt-3 space-y-2.5"
              >
                <select value={certForm.userId} onChange={(e) => setCertForm((p) => ({ ...p, userId: e.target.value }))} className={INPUT_CLASS}>
                  {data.students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.email})</option>)}
                </select>
                <select value={certForm.courseId} onChange={(e) => setCertForm((p) => ({ ...p, courseId: e.target.value }))} className={INPUT_CLASS}>
                  {data.courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
                <button type="submit" disabled={busy} className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)]">
                  Issue Verifiable Certificate
                </button>
              </form>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-4">
              <h3 className="text-sm font-bold">Issued Certificates ({data.certificates.length})</h3>
              <div className="mt-3 max-h-56 space-y-2 overflow-y-auto text-xs">
                {data.certificates.map((cert) => (
                  <div key={cert.id} className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-2.5">
                    <div>
                      <p className="font-bold">{cert.recipientName}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">{cert.courseTitle}</p>
                    </div>
                    <a href={`/certificates/verify/${cert.certificateCode}`} target="_blank" rel="noopener noreferrer" className="font-[var(--font-jetbrains-mono)] text-[11px] font-semibold text-[var(--accent-tech-ink)] hover:underline">
                      {cert.certificateCode}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {tab === "operations" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div>
              <h2 className="text-base font-bold">Create Student Fee Invoice</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await callApi("/api/academy-admin/lms", "POST", { action: "CREATE_INVOICE", data: invoiceForm }, "Fee invoice created.");
                  if (ok) setInvoiceForm((p) => ({ ...p, title: "" }));
                }}
                className="mt-3 grid gap-2.5 sm:grid-cols-2"
              >
                <select value={invoiceForm.userId} onChange={(e) => setInvoiceForm((p) => ({ ...p, userId: e.target.value }))} className={INPUT_CLASS}>
                  {data.students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <input type="number" required min={0} placeholder="Amount in paise (e.g. 199900)" value={invoiceForm.amountMinor} onChange={(e) => setInvoiceForm((p) => ({ ...p, amountMinor: Number(e.target.value) }))} className={INPUT_CLASS} />
                <input type="text" required placeholder="Invoice Title (e.g. Installment 2)" value={invoiceForm.title} onChange={(e) => setInvoiceForm((p) => ({ ...p, title: e.target.value }))} className={`${INPUT_CLASS} sm:col-span-2`} />
                <button type="submit" disabled={busy} className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] sm:col-span-2">
                  Issue Fee Invoice
                </button>
              </form>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-4">
              <h3 className="text-sm font-bold">Post Academy Announcement</h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await callApi("/api/academy-admin/lms", "POST", { action: "POST_ANNOUNCEMENT", data: { ...announceForm, isPinned: true } }, "Academy announcement posted.");
                  if (ok) setAnnounceForm({ title: "", body: "" });
                }}
                className="mt-3 space-y-2.5"
              >
                <input type="text" required placeholder="Announcement Title" value={announceForm.title} onChange={(e) => setAnnounceForm((p) => ({ ...p, title: e.target.value }))} className={INPUT_CLASS} />
                <textarea rows={2} required placeholder="Message to students..." value={announceForm.body} onChange={(e) => setAnnounceForm((p) => ({ ...p, body: e.target.value }))} className={INPUT_CLASS} />
                <button type="submit" disabled={busy} className="rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-semibold">
                  Send Academy Announcement
                </button>
              </form>
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-base font-bold">Fee Ledger &amp; Support Tickets</h2>
            <div className="mt-4 max-h-[420px] space-y-3 overflow-y-auto text-xs">
              {data.invoices.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-2.5">
                  <div>
                    <p className="font-bold">{inv.title} ({inv.invoiceNumber})</p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {inv.user.name} • {formatMinorCurrency(inv.amountMinor, inv.currency)} • {inv.status}
                    </p>
                  </div>
                  {inv.status !== "PAID" && (
                    <button
                      type="button"
                      onClick={() => void callApi("/api/academy-admin/lms", "POST", { action: "UPDATE_INVOICE", invoiceId: inv.id, data: { status: "PAID" } }, `Marked ${inv.invoiceNumber} PAID.`)}
                      className="rounded border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] px-2 py-1 text-[11px] font-semibold text-[var(--accent-creative-ink)]"
                    >
                      Mark Paid
                    </button>
                  )}
                </div>
              ))}

              {data.tickets.map((t) => (
                <div key={t.id} className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-3">
                  <div className="flex items-center justify-between">
                    <p className="font-bold">{t.subject}</p>
                    <span className="rounded bg-white/10 px-2 py-0.5 text-[10px]">{t.status}</span>
                  </div>
                  <p className="text-[var(--text-secondary)]">{t.message}</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder={t.adminReply ?? "Write support reply..."}
                      value={ticketReplies[t.id] ?? ""}
                      onChange={(e) => setTicketReplies((p) => ({ ...p, [t.id]: e.target.value }))}
                      className={`${INPUT_CLASS} mt-0`}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        void callApi(
                          "/api/academy-admin/lms",
                          "POST",
                          {
                            action: "REPLY_TICKET",
                            ticketId: t.id,
                            data: { status: "RESOLVED", adminReply: ticketReplies[t.id] ?? "Resolved by Academy Admin" },
                          },
                          "Support reply sent.",
                        )
                      }
                      className="shrink-0 rounded-lg bg-[var(--accent-tech)] px-3 py-1.5 text-[11px] font-semibold text-[var(--bg-canvas)]"
                    >
                      Reply
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
