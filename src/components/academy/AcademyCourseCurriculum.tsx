import { CheckCircle2 } from "lucide-react";
import { toSafeExternalUrl } from "@/lib/url";

type Lesson = {
  id: string;
  title: string;
  durationMinutes: number | null;
  isFreePreview: boolean;
  videoUrl: string | null;
};

type Module = {
  id: string;
  title: string;
  lessons: Lesson[];
};

export function AcademyCourseCurriculum({ modules }: { modules: Module[] }) {
  return (
    <div className="mt-4 space-y-3">
      {modules.map((mod) => (
        <details
          key={mod.id}
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4 open:pb-5"
        >
          <summary className="cursor-pointer list-none text-base font-semibold text-[var(--text-primary)] marker:content-none [&::-webkit-details-marker]:hidden">
            {mod.title}
          </summary>
          <ul className="mt-3 space-y-2 border-t border-[var(--border-subtle)] pt-3">
            {mod.lessons.map((lesson) => {
              const previewUrl =
                lesson.isFreePreview && lesson.videoUrl ? toSafeExternalUrl(lesson.videoUrl) : null;
              const durationLabel = lesson.durationMinutes ? `${lesson.durationMinutes} min` : "";
              return (
                <li
                  key={lesson.id}
                  className="flex items-center justify-between gap-3 text-sm text-[var(--text-secondary)]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent-creative-ink)]" aria-hidden="true" />
                    {lesson.title}
                  </span>
                  {previewUrl ? (
                    <a
                      href={previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 text-xs font-medium text-[var(--accent-creative-ink)] underline-offset-2 hover:underline"
                    >
                      Preview{durationLabel ? ` · ${durationLabel}` : ""}
                    </a>
                  ) : durationLabel ? (
                    <span className="shrink-0 text-xs text-[var(--text-muted)]">{durationLabel}</span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </details>
      ))}
    </div>
  );
}