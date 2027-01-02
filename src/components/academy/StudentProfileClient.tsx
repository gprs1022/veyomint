"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PROFILE_FIELD_IDS } from "@/lib/profile/profile-field-ids";
import { PasswordInputWithToggle } from "@/components/ui/PasswordInputWithToggle";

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
  const [confirmPassword, setConfirmPassword] = useState("");
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [passwordFormReady, setPasswordFormReady] = useState(false);

  useEffect(() => {
    setPasswordFormReady(true);
  }, []);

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
    setFeedback(null);
    setError(null);
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }
    setBusy(true);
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
      setConfirmPassword("");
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
                <label htmlFor={PROFILE_FIELD_IDS.name} className="block text-[11px] font-medium text-[var(--text-secondary)]">
                  Full Name
                </label>
                <input
                  id={PROFILE_FIELD_IDS.name}
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor={PROFILE_FIELD_IDS.phone} className="block text-[11px] font-medium text-[var(--text-secondary)]">
                  Phone
                </label>
                <input
                  id={PROFILE_FIELD_IDS.phone}
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <button type="submit" disabled={busy} className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] disabled:opacity-50">
                Save Profile
              </button>
            </form>
          </section>
        )}

        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h2 className="text-lg font-bold">Account Security</h2>
          {!passwordFormReady ? (
            <p className="mt-4 text-xs text-[var(--text-muted)]" aria-busy="true">
              Preparing password fields…
            </p>
          ) : (
            <form onSubmit={savePassword} className="mt-4 space-y-3">
              <PasswordInputWithToggle
                id={PROFILE_FIELD_IDS.currentPassword}
                label="Current password"
                value={currentPassword}
                onChange={setCurrentPassword}
                autoComplete="current-password"
              />
              <PasswordInputWithToggle
                id={PROFILE_FIELD_IDS.newPassword}
                label="New password (min 8 characters)"
                value={newPassword}
                onChange={setNewPassword}
                autoComplete="new-password"
                minLength={8}
              />
              <PasswordInputWithToggle
                id={PROFILE_FIELD_IDS.confirmPassword}
                label="Confirm new password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                autoComplete="new-password"
                minLength={8}
              />
              <label htmlFor={PROFILE_FIELD_IDS.revokeSessions} className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <input
                  id={PROFILE_FIELD_IDS.revokeSessions}
                  type="checkbox"
                  checked={revokeOtherSessions}
                  onChange={(e) => setRevokeOtherSessions(e.target.checked)}
                  suppressHydrationWarning
                />
                Sign out other active devices
              </label>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-semibold hover:bg-[var(--bg-surface-hover)]"
              >
                Update password
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}