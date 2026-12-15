"use client";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-red-400/30 bg-red-500/10 p-6">
      <h2 className="text-lg font-bold text-red-200">Admin view failed to load</h2>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        Check your database connection or retry loading this panel.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)]"
      >
        Retry
      </button>
    </div>
  );
}
