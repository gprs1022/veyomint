export default function AcademyLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8" aria-busy="true">
      <div className="h-6 w-36 animate-pulse rounded bg-white/10" />
      <div className="mt-4 h-10 w-1/2 animate-pulse rounded bg-white/10" />
      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="h-72 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          />
        ))}
      </div>
    </div>
  );
}
