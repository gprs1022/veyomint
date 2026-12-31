"use client";

import React, { useCallback, useEffect, useId, useState } from "react";
import { MoreVertical, X } from "lucide-react";
import {
  AdminFeedbackBanner,
  AdminStatusBadge,
} from "@/components/admin/AdminDashboardUi";

const INPUT_CLASS =
  "mt-1 block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]";

interface AcademyOption {
  id: string;
  name: string;
  slug: string;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  customerRole: string | null;
  isActive: boolean;
  emailVerifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
  staffAcademy: { id: string; name: string; slug: string } | null;
}

interface UserDetail extends UserRow {
  phone: string | null;
  capabilities: Array<{
    capability: string;
    status: string;
    rejectionReason: string | null;
    activatedAt: string | null;
  }>;
  roleApplications: Array<{
    id: string;
    capability: string;
    status: string;
    rejectionReason: string | null;
    createdAt: string;
  }>;
  auditHistory: Array<{
    id: string;
    action: string;
    metadata: unknown;
    createdAt: string;
    actor: { email: string; name: string };
  }>;
}

type ModalKind = "details" | "role" | "capabilities" | "status" | "revoke";

function formatWhen(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso));
}

export function SuperAdminUsersClient({
  currentActorId,
  academies,
}: {
  currentActorId: string;
  academies: AcademyOption[];
}) {
  const dialogTitleId = useId();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [items, setItems] = useState<UserRow[]>([]);

  const [q, setQ] = useState("");
  const [staffRole, setStaffRole] = useState("");
  const [customerRole, setCustomerRole] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [verifiedFilter, setVerifiedFilter] = useState("");

  const [menuUserId, setMenuUserId] = useState<string | null>(null);
  const [modal, setModal] = useState<{ kind: ModalKind; user: UserRow } | null>(null);
  const [detail, setDetail] = useState<UserDetail | null>(null);

  const [actionReason, setActionReason] = useState("");
  const [roleDraft, setRoleDraft] = useState<{
    role: "USER" | "ACADEMY_ADMIN" | "SUPER_ADMIN";
    staffAcademyId: string;
  }>({ role: "USER", staffAcademyId: academies[0]?.id ?? "" });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
      });
      if (q.trim()) params.set("q", q.trim());
      if (staffRole) params.set("staffRole", staffRole);
      if (customerRole) params.set("customerRole", customerRole);
      if (statusFilter) params.set("isActive", statusFilter);
      if (verifiedFilter) params.set("emailVerified", verifiedFilter);

      const res = await fetch(`/api/super-admin/users?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Failed to load users.");
        return;
      }
      const data = json.data as {
        items: UserRow[];
        total: number;
        totalPages: number;
      };
      setItems(
        data.items.map((u) => ({
          ...u,
          createdAt: String(u.createdAt),
          updatedAt: String(u.updatedAt),
          emailVerifiedAt: u.emailVerifiedAt ? String(u.emailVerifiedAt) : null,
        })),
      );
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch {
      setError("Network error loading users.");
    } finally {
      setLoading(false);
    }
  }, [page, q, staffRole, customerRole, statusFilter, verifiedFilter]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  async function openModal(kind: ModalKind, user: UserRow) {
    setMenuUserId(null);
    setActionReason("");
    setModal({ kind, user });
    if (kind === "role") {
      setRoleDraft({
        role: user.role as typeof roleDraft.role,
        staffAcademyId: user.staffAcademy?.id ?? academies[0]?.id ?? "",
      });
    }
    if (kind === "details" || kind === "capabilities") {
      setDetail(null);
      const res = await fetch(`/api/super-admin/users/${user.id}`, { cache: "no-store" });
      const json = await res.json();
      if (res.ok && json.ok) {
        const u = json.data.user as UserDetail;
        setDetail({
          ...u,
          createdAt: String(u.createdAt),
          updatedAt: String(u.updatedAt),
          emailVerifiedAt: u.emailVerifiedAt ? String(u.emailVerifiedAt) : null,
          auditHistory: u.auditHistory.map((a) => ({
            ...a,
            createdAt: String(a.createdAt),
          })),
          roleApplications: u.roleApplications.map((r) => ({
            ...r,
            createdAt: String(r.createdAt),
          })),
        });
      }
    }
  }

  function closeModal() {
    setModal(null);
    setDetail(null);
  }

  async function applyRole() {
    if (!modal) return;
    if (actionReason.trim().length < 3) {
      setError("Reason is required (min 3 characters).");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/super-admin/users/${modal.user.id}/access`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: roleDraft.role,
          staffAcademyId:
            roleDraft.role === "ACADEMY_ADMIN" ? roleDraft.staffAcademyId : null,
          reason: actionReason.trim(),
          expectedUpdatedAt: modal.user.updatedAt,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Failed to update role.");
        return;
      }
      setFeedback("Staff role updated. All sessions for this user were revoked.");
      closeModal();
      await loadUsers();
    } catch {
      setError("Network error updating role.");
    } finally {
      setBusy(false);
    }
  }

  async function applyStatus(isActive: boolean) {
    if (!modal) return;
    if (actionReason.trim().length < 3) {
      setError("Reason is required (min 3 characters).");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/super-admin/users/${modal.user.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isActive,
          reason: actionReason.trim(),
          expectedUpdatedAt: modal.user.updatedAt,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Failed to update status.");
        return;
      }
      setFeedback(isActive ? "User activated." : "User suspended and sessions revoked.");
      closeModal();
      await loadUsers();
    } catch {
      setError("Network error updating status.");
    } finally {
      setBusy(false);
    }
  }

  async function forceLogout() {
    if (!modal) return;
    if (actionReason.trim().length < 3) {
      setError("Reason is required (min 3 characters).");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/super-admin/users/${modal.user.id}/sessions/revoke`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: actionReason.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Failed to revoke sessions.");
        return;
      }
      setFeedback("All active sessions revoked.");
      closeModal();
    } catch {
      setError("Network error revoking sessions.");
    } finally {
      setBusy(false);
    }
  }

  async function patchCapability(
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
      setFeedback(`Capability ${decision.toLowerCase()}d.`);
      if (modal?.user.id === userId) {
        await openModal("capabilities", modal.user);
      }
    } catch {
      setError("Network error updating capability.");
    } finally {
      setBusy(false);
    }
  }

  const isSelf = (id: string) => id === currentActorId;

  return (
    <div className="space-y-6">
      {feedback ? (
        <AdminFeedbackBanner kind="success" message={feedback} />
      ) : null}
      {error ? <AdminFeedbackBanner kind="error" message={error} /> : null}

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <label className="text-[11px] font-medium text-[var(--text-secondary)]">Search</label>
            <input
              value={q}
              onChange={(e) => {
                setPage(1);
                setQ(e.target.value);
              }}
              placeholder="Name or email"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[var(--text-secondary)]">Staff role</label>
            <select
              value={staffRole}
              onChange={(e) => {
                setPage(1);
                setStaffRole(e.target.value);
              }}
              className={INPUT_CLASS}
            >
              <option value="">All</option>
              <option value="USER">USER</option>
              <option value="ACADEMY_ADMIN">ACADEMY_ADMIN</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-medium text-[var(--text-secondary)]">Customer role</label>
            <select
              value={customerRole}
              onChange={(e) => {
                setPage(1);
                setCustomerRole(e.target.value);
              }}
              className={INPUT_CLASS}
            >
              <option value="">All</option>
              <option value="BUYER">BUYER</option>
              <option value="STUDENT">STUDENT</option>
              <option value="BOTH">BOTH</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-medium text-[var(--text-secondary)]">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setPage(1);
                setStatusFilter(e.target.value);
              }}
              className={INPUT_CLASS}
            >
              <option value="">All</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-medium text-[var(--text-secondary)]">Email</label>
            <select
              value={verifiedFilter}
              onChange={(e) => {
                setPage(1);
                setVerifiedFilter(e.target.value);
              }}
              className={INPUT_CLASS}
            >
              <option value="">All</option>
              <option value="verified">Verified</option>
              <option value="unverified">Unverified</option>
            </select>
          </div>
        </div>
        <p className="mt-3 text-xs text-[var(--text-muted)]">
          {loading ? "Loading…" : `${total} user${total === 1 ? "" : "s"} total`}
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                <th className="px-2 py-2 font-medium">Name</th>
                <th className="px-2 py-2 font-medium">Email</th>
                <th className="px-2 py-2 font-medium">Staff</th>
                <th className="px-2 py-2 font-medium">Customer</th>
                <th className="px-2 py-2 font-medium">Status</th>
                <th className="px-2 py-2 font-medium">Verified</th>
                <th className="px-2 py-2 font-medium">Academy</th>
                <th className="px-2 py-2 font-medium">Joined</th>
                <th className="px-2 py-2 w-10" />
              </tr>
            </thead>
            <tbody>
              {items.map((user) => (
                <tr key={user.id} className="border-b border-[var(--border-subtle)]/60">
                  <td className="px-2 py-2.5 font-medium">{user.name}</td>
                  <td className="px-2 py-2.5 font-[var(--font-jetbrains-mono)]">{user.email}</td>
                  <td className="px-2 py-2.5">{user.role}</td>
                  <td className="px-2 py-2.5">{user.customerRole ?? "—"}</td>
                  <td className="px-2 py-2.5">
                    <AdminStatusBadge variant={user.isActive ? "success" : "default"}>
                      {user.isActive ? "Active" : "Inactive"}
                    </AdminStatusBadge>
                  </td>
                  <td className="px-2 py-2.5">
                    {user.emailVerifiedAt ? "Verified" : "Unverified"}
                  </td>
                  <td className="px-2 py-2.5">{user.staffAcademy?.name ?? "—"}</td>
                  <td className="px-2 py-2.5 text-[var(--text-muted)]">
                    {formatWhen(user.createdAt)}
                  </td>
                  <td className="relative px-2 py-2.5">
                    <button
                      type="button"
                      aria-label={`Actions for ${user.email}`}
                      disabled={isSelf(user.id)}
                      title={isSelf(user.id) ? "Cannot modify your own row" : undefined}
                      onClick={() =>
                        setMenuUserId((prev) => (prev === user.id ? null : user.id))
                      }
                      className="rounded-lg border border-[var(--border-medium)] p-1.5 disabled:opacity-40"
                    >
                      <MoreVertical className="h-4 w-4" aria-hidden="true" />
                    </button>
                    {menuUserId === user.id ? (
                      <div
                        role="menu"
                        className="absolute right-0 z-20 mt-1 w-48 rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] py-1 shadow-lg"
                      >
                        {(
                          [
                            ["details", "View details"],
                            ["role", "Assign / change role"],
                            ["capabilities", "Manage capabilities"],
                            ["status", user.isActive ? "Deactivate user" : "Activate user"],
                            ["revoke", "Force logout"],
                          ] as const
                        ).map(([kind, label]) => (
                          <button
                            key={kind}
                            type="button"
                            role="menuitem"
                            className="block w-full px-3 py-2 text-left hover:bg-[var(--bg-surface-hover)]"
                            onClick={() => void openModal(kind, user)}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 text-xs">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => p - 1)}
            className="rounded border border-[var(--border-medium)] px-3 py-1 disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-[var(--text-muted)]">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((p) => p + 1)}
            className="rounded border border-[var(--border-medium)] px-3 py-1 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </section>

      {modal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="presentation"
          onClick={closeModal}
        >
          <div
            role="dialog"
            aria-labelledby={dialogTitleId}
            aria-modal="true"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <h2 id={dialogTitleId} className="text-base font-bold">
                {modal.kind === "details" && "User details"}
                {modal.kind === "role" && "Assign staff role"}
                {modal.kind === "capabilities" && "Capabilities"}
                {modal.kind === "status" &&
                  (modal.user.isActive ? "Deactivate user" : "Activate user")}
                {modal.kind === "revoke" && "Force logout"}
              </h2>
              <button type="button" onClick={closeModal} aria-label="Close dialog">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {modal.user.name} · {modal.user.email}
            </p>

            {modal.kind === "details" && (
              <div className="mt-4 space-y-3 text-xs">
                {!detail ? (
                  <p className="text-[var(--text-muted)]">Loading profile…</p>
                ) : (
                  <>
                    <p>Phone: {detail.phone ?? "—"}</p>
                    <p>Staff: {detail.role}</p>
                    <p>Customer: {detail.customerRole ?? "—"}</p>
                    <p>Academy: {detail.staffAcademy?.name ?? "—"}</p>
                    <p>Joined: {formatWhen(detail.createdAt)}</p>
                    <p>Updated: {formatWhen(detail.updatedAt)}</p>
                    <h3 className="pt-2 font-semibold">Recent audit</h3>
                    <ul className="max-h-40 space-y-1 overflow-y-auto">
                      {detail.auditHistory.length === 0 ? (
                        <li className="text-[var(--text-muted)]">No audit entries.</li>
                      ) : (
                        detail.auditHistory.map((a) => (
                          <li key={a.id}>
                            {a.action} · {a.actor.email} · {formatWhen(a.createdAt)}
                          </li>
                        ))
                      )}
                    </ul>
                  </>
                )}
              </div>
            )}

            {modal.kind === "role" && (
              <div className="mt-4 space-y-3">
                <p className="text-xs text-amber-600">
                  This revokes all active sessions for this user.
                </p>
                <select
                  value={roleDraft.role}
                  onChange={(e) =>
                    setRoleDraft((d) => ({
                      ...d,
                      role: e.target.value as typeof roleDraft.role,
                    }))
                  }
                  className={INPUT_CLASS}
                >
                  <option value="USER">USER</option>
                  <option value="ACADEMY_ADMIN">ACADEMY_ADMIN</option>
                  <option
                    value="SUPER_ADMIN"
                    disabled={!modal.user.isActive}
                  >
                    SUPER_ADMIN{!modal.user.isActive ? " (user must be active)" : ""}
                  </option>
                </select>
                {roleDraft.role === "ACADEMY_ADMIN" ? (
                  <select
                    value={roleDraft.staffAcademyId}
                    onChange={(e) =>
                      setRoleDraft((d) => ({ ...d, staffAcademyId: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  >
                    {academies.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                ) : null}
                <ReasonField value={actionReason} onChange={setActionReason} />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void applyRole()}
                  className="w-full rounded-lg bg-[var(--accent-creative)] py-2 text-xs font-semibold text-[var(--text-inverse)]"
                >
                  Save role
                </button>
              </div>
            )}

            {modal.kind === "capabilities" && (
              <div className="mt-4 space-y-2 text-xs">
                {!detail ? (
                  <p className="text-[var(--text-muted)]">Loading…</p>
                ) : (
                  <>
                    {detail.capabilities.map((c) => (
                      <div
                        key={c.capability}
                        className="flex flex-wrap items-center justify-between gap-2 rounded border border-[var(--border-subtle)] p-2"
                      >
                        <span>
                          {c.capability}: {c.status}
                        </span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            disabled={busy}
                            className="text-[var(--accent-creative-ink)] hover:underline"
                            onClick={() =>
                              void patchCapability(modal.user.id, c.capability, "APPROVE")
                            }
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            className="text-red-500 hover:underline"
                            onClick={() =>
                              void patchCapability(modal.user.id, c.capability, "REJECT")
                            }
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            className="hover:underline"
                            onClick={() =>
                              void patchCapability(modal.user.id, c.capability, "REVOKE")
                            }
                          >
                            Revoke
                          </button>
                        </div>
                      </div>
                    ))}
                    {detail.roleApplications.length > 0 ? (
                      <p className="pt-2 text-[var(--text-muted)]">
                        Pending applications:{" "}
                        {detail.roleApplications.map((r) => r.capability).join(", ")}
                      </p>
                    ) : null}
                  </>
                )}
              </div>
            )}

            {(modal.kind === "status" || modal.kind === "revoke") && (
              <div className="mt-4 space-y-3">
                {modal.kind === "status" && !modal.user.isActive ? null : (
                  <p className="text-xs text-amber-600">
                    {modal.kind === "revoke"
                      ? "Ends every active session immediately."
                      : "Deactivating revokes all sessions. Accounts are not deleted."}
                  </p>
                )}
                <ReasonField value={actionReason} onChange={setActionReason} />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void (modal.kind === "revoke"
                      ? forceLogout()
                      : applyStatus(!modal.user.isActive))
                  }
                  className="w-full rounded-lg bg-[var(--accent-creative)] py-2 text-xs font-semibold text-[var(--text-inverse)]"
                >
                  {modal.kind === "revoke"
                    ? "Revoke all sessions"
                    : modal.user.isActive
                      ? "Deactivate"
                      : "Activate"}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ReasonField({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
      Reason (audit trail)
      <input
        required
        minLength={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={INPUT_CLASS}
        placeholder="Why is this change needed?"
      />
    </label>
  );
}