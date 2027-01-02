export type LessonModuleShape = {
  lessons: Array<{ id: string }>;
};

/** Applicable lesson IDs in curriculum order (deduped by id). */
export function orderedLessonIds(modules: LessonModuleShape[]): string[] {
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const mod of modules) {
    for (const lesson of mod.lessons) {
      if (seen.has(lesson.id)) continue;
      seen.add(lesson.id);
      ids.push(lesson.id);
    }
  }
  return ids;
}

export type CourseProgressSnapshot = {
  completedCount: number;
  totalLessons: number;
  /** null when there are zero lessons (no percentage shown). */
  percent: number | null;
};

export function computeCourseProgress(
  modules: LessonModuleShape[],
  completedLessonIds: string[],
): CourseProgressSnapshot {
  const applicable = orderedLessonIds(modules);
  const applicableSet = new Set(applicable);
  const completed = new Set(
    completedLessonIds.filter((id) => applicableSet.has(id)),
  );
  const totalLessons = applicable.length;
  const completedCount = completed.size;
  if (totalLessons === 0) {
    return { completedCount: 0, totalLessons: 0, percent: null };
  }
  const percent = Math.min(100, Math.round((completedCount / totalLessons) * 100));
  return { completedCount, totalLessons, percent };
}

export type AttendanceSnapshot = {
  present: number;
  totalRecords: number;
};

export type AttendanceDisplay =
  | { kind: "empty" }
  | { kind: "recorded"; present: number; total: number; ratePercent: number | null };

export function describeAttendance({ present, totalRecords }: AttendanceSnapshot): AttendanceDisplay {
  if (totalRecords === 0) {
    return { kind: "empty" };
  }
  const ratePercent =
    totalRecords > 0 ? Math.min(100, Math.round((present / totalRecords) * 100)) : null;
  return { kind: "recorded", present, total: totalRecords, ratePercent };
}

export function attendanceSummaryText(snapshot: AttendanceSnapshot): string {
  const display = describeAttendance(snapshot);
  if (display.kind === "empty") {
    return "No attendance recorded yet.";
  }
  return `${display.present} of ${display.total} marked sessions present`;
}

export type ContinueLearningTarget =
  | { kind: "lesson"; lessonId: string }
  | { kind: "review" }
  | { kind: "open" };

export function pickContinueLearningTarget(
  modules: LessonModuleShape[],
  completedLessonIds: string[],
): ContinueLearningTarget {
  const applicable = orderedLessonIds(modules);
  if (applicable.length === 0) {
    return { kind: "open" };
  }
  const completed = new Set(completedLessonIds);
  const nextId = applicable.find((id) => !completed.has(id));
  if (nextId) {
    return { kind: "lesson", lessonId: nextId };
  }
  return { kind: "review" };
}

export function continueLearningHref(courseSlug: string, target: ContinueLearningTarget): string {
  const base = `/academy/dashboard/${courseSlug}`;
  if (target.kind === "lesson") {
    return `${base}#lesson-${target.lessonId}`;
  }
  return base;
}

export function continueLearningLabel(target: ContinueLearningTarget): string {
  if (target.kind === "lesson") {
    return "Continue learning";
  }
  if (target.kind === "review") {
    return "Review course";
  }
  return "Open course";
}