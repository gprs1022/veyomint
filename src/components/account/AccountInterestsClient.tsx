"use client";

import { CustomerRole } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const OPTIONS: { value: CustomerRole; label: string; detail: string }[] = [
  {
    value: CustomerRole.BUYER,
    label: "Buy digital assets",
    detail: "Characters, backgrounds and bundles in the Store",
  },
  {
    value: CustomerRole.STUDENT,
    label: "Take a course",
    detail: "Veyomint Academy animation classes",
  },
  {
    value: CustomerRole.BOTH,
    label: "Both",
    detail: "Store and Academy with the same account",
  },
];

const PROFILE_AFTER_SAVE = "/account/profile?interests=updated";

export function AccountInterestsClient({
  initialRole,
  redirectAfterSave = PROFILE_AFTER_SAVE,
}: {
  initialRole: CustomerRole | null;
  /** When set, navigate here after a successful save (default: full profile page). */
  redirectAfterSave?: string | false;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<CustomerRole | null>(initialRole);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!selected) {
      setError("Choose one option.");
      return;
    }
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/account/interests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerRole: selected }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Could not save.");
        return;
      }
      if (redirectAfterSave) {
        router.push(redirectAfterSave);
        router.refresh();
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError("Network error.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <fieldset className="space-y-3">
        <legend className="sr-only">My interests</legend>
        {OPTIONS.map((opt) => {
          const active = selected === opt.value;
          return (
            <label
              key={opt.value}
              className={`flex cursor-pointer gap-3 rounded-lg border px-4 py-3 transition-colors ${
                active
                  ? "border-[var(--accent-creative)] bg-[var(--accent-creative-bg)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-medium)]"
              }`}
            >
              <input
                type="radio"
                name="customerRole"
                className="mt-1 h-4 w-4 shrink-0 accent-[var(--accent-creative)]"
                checked={active}
                onChange={() => setSelected(opt.value)}
                suppressHydrationWarning
              />
              <span>
                <span className="block text-sm font-medium text-[var(--text-primary)]">{opt.label}</span>
                <span className="mt-0.5 block text-sm text-[var(--text-muted)]">{opt.detail}</span>
              </span>
            </label>
          );
        })}
      </fieldset>
      {error && (
        <p role="alert" className="text-sm text-[var(--text-danger)]">
          {error}
        </p>
      )}
      {saved && (
        <p className="text-sm text-[var(--accent-creative-ink)]">Saved.</p>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={save}
        className="h-10 w-full rounded-lg bg-[var(--accent-creative)] text-sm font-medium text-[var(--text-inverse)] transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {busy ? "Saving…" : "Save interests"}
      </button>
    </div>
  );
}