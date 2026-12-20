"use client";

import { CustomerRole } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AccountInterestsClient } from "@/components/account/AccountInterestsClient";
import { StudentProfileClient } from "@/components/academy/StudentProfileClient";

const INPUT =
  "mt-1 block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]";

export function AccountProfileClient({
  initial,
  customerRole,
  academyName,
  interestsSaved,
}: {
  initial: {
    name: string;
    email: string;
    phone: string;
    username: string;
    avatarUrl: string;
    bio: string;
    country: string;
    companyName: string;
    website: string;
  };
  customerRole: CustomerRole | null;
  academyName: string;
  interestsSaved: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState(initial.name);
  const [phone, setPhone] = useState(initial.phone);
  const [username, setUsername] = useState(initial.username);
  const [avatarUrl, setAvatarUrl] = useState(initial.avatarUrl);
  const [bio, setBio] = useState(initial.bio);
  const [country, setCountry] = useState(initial.country);
  const [companyName, setCompanyName] = useState(initial.companyName);
  const [website, setWebsite] = useState(initial.website);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          username,
          avatarUrl,
          bio,
          country,
          companyName,
          socialLinksJson: { website },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setErr(json?.error?.message ?? "Could not save profile.");
        return;
      }
      setMsg("Profile saved.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      {interestsSaved && (
        <p
          role="status"
          className="rounded-xl border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] px-4 py-3 text-sm text-[var(--accent-creative-ink)]"
        >
          Your interests were saved.
        </p>
      )}
      {msg && (
        <p role="status" className="text-sm text-[var(--accent-creative-ink)]">
          {msg}
        </p>
      )}
      {err && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {err}
        </p>
      )}

      <form onSubmit={saveProfile} className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="text-lg font-bold">Personal details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Full name</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className={INPUT} />
          </div>
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Email</label>
            <input disabled value={initial.email} className={`${INPUT} opacity-70`} />
          </div>
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Username</label>
            <input value={username} onChange={(e) => setUsername(e.target.value)} className={INPUT} placeholder="optional" />
          </div>
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Mobile</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className={INPUT} />
          </div>
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Country</label>
            <input value={country} onChange={(e) => setCountry(e.target.value)} className={INPUT} />
          </div>
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Company (optional)</label>
            <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} className={INPUT} />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-[var(--text-secondary)]">Profile picture URL</label>
            <input value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} className={INPUT} placeholder="https://" />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-[var(--text-secondary)]">Bio</label>
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} className={INPUT} />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-[var(--text-secondary)]">Website</label>
            <input value={website} onChange={(e) => setWebsite(e.target.value)} className={INPUT} placeholder="https://" />
          </div>
        </div>
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-sm font-semibold text-[var(--text-inverse)] disabled:opacity-50"
        >
          {busy ? "Saving…" : "Save profile"}
        </button>
      </form>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="text-lg font-bold">Sign-in preference</h2>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Used for routing only. Does not grant course or store access.
        </p>
        <div className="mt-4">
          <AccountInterestsClient
            initialRole={customerRole}
            redirectAfterSave="/account/profile?interests=updated"
          />
        </div>
      </section>

      <StudentProfileClient
        initialName={name}
        initialPhone={phone}
        email={initial.email}
        academyName={academyName}
        securityOnly
      />
    </div>
  );
}