"use client";

export default function AcademyError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">Unable to load Academy view</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        Please try again or return to the course catalog.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-lg bg-[var(--accent-creative)] px-5 py-2.5 text-sm font-semibold text-[var(--text-inverse)]"
      >
        Retry
      </button>
    </main>
  );
}
