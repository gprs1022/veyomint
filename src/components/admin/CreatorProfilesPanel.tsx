"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

export type CreatorApplicationRow = {
  id: string;
  roleType: "VOICE_ARTIST" | "SCRIPT_WRITER";
  status: string;
  name: string;
  email: string;
  phone: string;
  languages: string;
  stylesOrGenres: string;
  expectedRate: string;
  sampleUrl: string;
  portfolioUrl: string | null;
  bio: string;
  avatarMediaSlug: string;
  createdAt: string;
};

const ROLE_LABEL: Record<CreatorApplicationRow["roleType"], string> = {
  VOICE_ARTIST: "Voice artist",
  SCRIPT_WRITER: "Script writer",
};

export function CreatorProfilesPanel({
  applications,
}: {
  applications: CreatorApplicationRow[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function reject(id: string) {
    if (!window.confirm("Reject this creator application?")) return;
    setBusyId(id);
    setMessage(null);
    setError(null);
    const res = await fetch(`/api/admin/creator-applications/${id}/reject`, { method: "POST" });
    setBusyId(null);
    if (!res.ok) {
      setError("Reject failed.");
      return;
    }
    setMessage("Application rejected.");
    router.refresh();
  }

  async function publish(id: string) {
    setBusyId(id);
    setMessage(null);
    setError(null);
    const res = await fetch(`/api/admin/creator-applications/${id}/publish`, { method: "POST" });
    const json = await res.json();
    setBusyId(null);
    if (!res.ok || !json.ok) {
      setError(json?.error?.message ?? "Publish failed.");
      return;
    }
    setMessage(
      json.data?.alreadyPublished
        ? "Profile was already published."
        : `Published on /store/creators (${json.data?.profileSlug ?? "ok"}).`,
    );
    router.refresh();
  }

  if (applications.length === 0) {
    return (
      <p className="mt-3 text-xs text-[var(--text-muted)]">
        No pending creator applications. Voice/script apply forms feed this queue (not contact inquiries).
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {message ? <p className="text-xs text-[var(--accent-creative-ink)]">{message}</p> : null}
      {error ? (
        <p role="alert" className="text-xs text-[var(--text-danger)]">
          {error}
        </p>
      ) : null}
      <ul className="space-y-4">
        {applications.map((app) => (
          <li
            key={app.id}
            className="flex flex-col gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:flex-row"
          >
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border border-[var(--border-medium)] bg-[var(--bg-subtle)]">
              <Image
                src={`/api/media/${app.avatarMediaSlug}`}
                alt=""
                fill
                className="object-cover"
                sizes="80px"
                unoptimized
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-[var(--text-primary)]">
                {app.name}{" "}
                <span className="text-xs font-normal text-[var(--text-muted)]">
                  · {ROLE_LABEL[app.roleType]}
                </span>
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {app.email} · {app.phone}
              </p>
              <p className="mt-2 text-xs text-[var(--text-muted)]">
                {app.languages} · {app.stylesOrGenres} · {app.expectedRate}
              </p>
              <p className="mt-2 line-clamp-3 text-xs text-[var(--text-secondary)]">{app.bio}</p>
              <a
                href={app.sampleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-xs text-[var(--accent-creative-ink)] underline"
              >
                Open sample
              </a>
            </div>
            <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
              <button
                type="button"
                disabled={busyId === app.id}
                onClick={() => void publish(app.id)}
                className="h-11 rounded-lg bg-[var(--accent-creative)] px-4 text-xs font-semibold text-[var(--text-inverse)] disabled:opacity-50"
              >
                {busyId === app.id ? "Publishing…" : "Publish profile"}
              </button>
              <button
                type="button"
                disabled={busyId === app.id}
                onClick={() => void reject(app.id)}
                className="h-11 rounded-lg border border-[var(--border-medium)] px-4 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-50"
              >
                Reject
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}