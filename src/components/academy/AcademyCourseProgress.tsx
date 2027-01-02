type AcademyCourseProgressProps = {
  completedCount: number;
  totalLessons: number;
  percent: number | null;
  /** Optional compact layout for dashboard cards. */
  compact?: boolean;
};

export function AcademyCourseProgress({
  completedCount,
  totalLessons,
  percent,
  compact = false,
}: AcademyCourseProgressProps) {
  if (totalLessons === 0) {
    return (
      <p className="text-sm text-[var(--text-muted)]">No lessons in this course yet.</p>
    );
  }

  const label = `${completedCount} of ${totalLessons} lessons completed`;
  const barValue = percent ?? 0;

  return (
    <div className={compact ? "mt-3" : "mt-2"}>
      <div className="flex items-center justify-between gap-2 text-sm text-[var(--text-secondary)]">
        <span aria-hidden="true">{label}</span>
        {percent !== null ? (
          <span
            className="font-[var(--font-jetbrains-mono)] text-xs text-[var(--text-muted)]"
            aria-hidden="true"
          >
            {percent}%
          </span>
        ) : null}
      </div>
      <div
        role="progressbar"
        aria-valuenow={barValue}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-canvas)]"
      >
        <div
          className="h-full bg-[var(--accent-creative)] transition-[width] duration-300"
          style={{ width: `${barValue}%` }}
        />
      </div>
    </div>
  );
}