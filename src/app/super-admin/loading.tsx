export default function SuperAdminLoading() {
  return (
    <div className="space-y-4 animate-pulse" aria-busy="true" aria-label="Loading super admin workspace">
      <div className="h-8 w-64 rounded bg-[var(--bg-surface)]" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 rounded-xl bg-[var(--bg-surface)]" />
        ))}
      </div>
      <div className="h-96 rounded-2xl bg-[var(--bg-surface)]" />
    </div>
  );
}