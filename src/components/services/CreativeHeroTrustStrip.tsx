const CHIPS = [
  "Custom characters & backgrounds",
  "Hindi and English production",
  "YouTube-ready masters",
] as const;

export function CreativeHeroTrustStrip() {
  return (
    <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] py-4">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-4 text-sm text-[var(--text-secondary)] sm:px-6 lg:px-8">
        {CHIPS.map((chip) => (
          <span key={chip} className="font-[var(--font-jetbrains-mono)] text-xs tracking-wide sm:text-sm">
            {chip}
          </span>
        ))}
      </div>
    </div>
  );
}