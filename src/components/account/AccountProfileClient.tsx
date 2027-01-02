"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PROFILE_FIELD_IDS } from "@/lib/profile/profile-field-ids";

const INPUT =
  "mt-1 block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]";

export function AccountProfileClient({
  initial,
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
        <p role="alert" className="text-sm text-[var(--text-danger)]">
          {err}
        </p>
      )}

      <form onSubmit={saveProfile} className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="text-lg font-bold">Personal details</h2>
        <p className="text-sm text-[var(--text-muted)]">
          Password and sign-in preferences live under{" "}
          <a href="/account/settings" className="text-[var(--accent-creative-ink)] hover:underline">
            Settings
          </a>
          .
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={PROFILE_FIELD_IDS.name} className="text-xs font-medium text-[var(--text-secondary)]">
              Full name
            </label>
            <input
              id={PROFILE_FIELD_IDS.name}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={INPUT}
            />
          </div>
          <div>
            <label htmlFor={PROFILE_FIELD_IDS.email} className="text-xs font-medium text-[var(--text-secondary)]">
              Email
            </label>
            <input id={PROFILE_FIELD_IDS.email} disabled value={initial.email} className={`${INPUT} opacity-70`} />
          </div>
          <div>
            <label htmlFor={PROFILE_FIELD_IDS.username} className="text-xs font-medium text-[var(--text-secondary)]">
              Username
            </label>
            <input
              id={PROFILE_FIELD_IDS.username}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={INPUT}
              placeholder="optional"
            />
          </div>
          <div>
            <label htmlFor={PROFILE_FIELD_IDS.phone} className="text-xs font-medium text-[var(--text-secondary)]">
              Mobile
            </label>
            <input
              id={PROFILE_FIELD_IDS.phone}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={INPUT}
            />
          </div>
          <div>
            <label htmlFor={PROFILE_FIELD_IDS.country} className="text-xs font-medium text-[var(--text-secondary)]">
              Country
            </label>
            <input
              id={PROFILE_FIELD_IDS.country}
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className={INPUT}
            />
          </div>
          <div>
            <label htmlFor={PROFILE_FIELD_IDS.companyName} className="text-xs font-medium text-[var(--text-secondary)]">
              Company (optional)
            </label>
            <input
              id={PROFILE_FIELD_IDS.companyName}
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className={INPUT}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor={PROFILE_FIELD_IDS.avatarUrl} className="text-xs font-medium text-[var(--text-secondary)]">
              Profile picture URL
            </label>
            <input
              id={PROFILE_FIELD_IDS.avatarUrl}
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              className={INPUT}
              placeholder="https://"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor={PROFILE_FIELD_IDS.bio} className="text-xs font-medium text-[var(--text-secondary)]">
              Bio
            </label>
            <textarea
              id={PROFILE_FIELD_IDS.bio}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className={INPUT}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor={PROFILE_FIELD_IDS.website} className="text-xs font-medium text-[var(--text-secondary)]">
              Website
            </label>
            <input
              id={PROFILE_FIELD_IDS.website}
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className={INPUT}
              placeholder="https://"
            />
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
    </div>
  );
}