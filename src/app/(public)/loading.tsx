export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" aria-busy="true">
      <div className="h-6 w-40 animate-pulse rounded bg-white/10" />
      <div className="mt-4 h-10 w-2/3 animate-pulse rounded bg-white/10" />
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="h-64 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          />
        ))}
      </div>
    </div>
  );
}
