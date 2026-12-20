"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

const INPUT_CLASS =
  "mt-1 block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]";

export function StudentProfileClient({
  initialName,
  initialPhone,
  email,
  academyName,
  securityOnly = false,
}: {
  initialName: string;
  initialPhone: string;
  email: string;
  academyName: string;
  securityOnly?: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await fetch("/api/academy/student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "UPDATE_PROFILE", data: { name, phone } }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Failed to update profile.");
        return;
      }
      setFeedback("Profile updated.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await fetch("/api/academy/student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CHANGE_PASSWORD",
          data: { currentPassword, newPassword, revokeOtherSessions },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to update password.");
        return;
      }
      setFeedback("Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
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

      <div className={securityOnly ? "" : "grid gap-6 md:grid-cols-2"}>
        {!securityOnly && (
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-lg font-bold">Personal Profile</h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {email} • Assigned Academy: {academyName}
            </p>
            <form onSubmit={saveProfile} className="mt-4 space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-[var(--text-secondary)]">Full Name</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={INPUT_CLASS} />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[var(--text-secondary)]">Phone</label>
                <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className={INPUT_CLASS} />
              </div>
              <button type="submit" disabled={busy} className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] disabled:opacity-50">
                Save Profile
              </button>
            </form>
          </section>
        )}

        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h2 className="text-lg font-bold">Account Security</h2>
          <form onSubmit={savePassword} className="mt-4 space-y-3">
            <div>
              <label className="block text-[11px] font-medium text-[var(--text-secondary)]">Current Password</label>
              <input type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--text-secondary)]">New Password (min 8 chars)</label>
              <input type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={INPUT_CLASS} />
            </div>
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input type="checkbox" checked={revokeOtherSessions} onChange={(e) => setRevokeOtherSessions(e.target.checked)} />
              Sign out other active devices
            </label>
            <button type="submit" disabled={busy} className="rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-semibold hover:bg-[var(--bg-surface-hover)]">
              Update Password
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
