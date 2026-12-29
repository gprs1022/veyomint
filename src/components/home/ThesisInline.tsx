import { parseBrandStoryStages } from "@/lib/brand-story";

/** Thesis chain that wraps only between full stages (never orphans "Growth." alone). */
export function ThesisInline({ story, className = "" }: { story: string; className?: string }) {
  const stages = parseBrandStoryStages(story);
  if (stages.length === 0) return null;

  return (
    <p className={`flex flex-wrap items-baseline gap-x-2 gap-y-1 ${className}`.trim()}>
      {stages.map((word, i) => (
        <span key={`${word}-${i}`} className="inline-flex items-baseline gap-x-2 whitespace-nowrap">
          <span>{word}</span>
          {i < stages.length - 1 ? (
            <span aria-hidden="true" className="text-[var(--text-muted)]">
              →
            </span>
          ) : null}
        </span>
      ))}
    </p>
  );
}