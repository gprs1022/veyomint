"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function RequeueDeadOutboxButton({ count }: { count: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (count <= 0) return null;

  async function onRequeue() {
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/outbox/requeue-dead", { method: "POST" });
      const json = (await res.json()) as { ok?: boolean; requeued?: number; error?: { message?: string } };
      if (!res.ok || !json.ok) {
        setError(json.error?.message ?? "Could not requeue dead jobs.");
        return;
      }
      setMessage(`Requeued ${json.requeued ?? 0} job(s) to PENDING. Run the outbox worker or wait for cron.`);
      router.refresh();
    } catch {
      setError("Network error while requeueing outbox jobs.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={busy}
        onClick={() => void onRequeue()}
        className="rounded-lg border border-amber-500/50 bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-amber-500/10 disabled:opacity-60"
      >
        {busy ? "Requeueing…" : "Requeue DEAD jobs"}
      </button>
      {message && (
        <p role="status" className="text-xs text-[var(--accent-creative-ink)]">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}