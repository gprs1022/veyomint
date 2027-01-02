import { prisma } from "@/lib/db";
import {
  computeCourseProgress,
  pickContinueLearningTarget,
  type LessonModuleShape,
} from "@/modules/academy/course-progress";
import {
  filterUpcomingClassSessions,
  pickNearestUpcomingClassSession,
} from "@/modules/academy/class-session-upcoming";

export type EnrollmentCourseRef = {
  course: { id: string; slug: string; title: string; modules: LessonModuleShape[] };
  batch: { id: string } | null;
};

export type CourseProgressRow = {
  courseId: string;
  courseSlug: string;
  completedCount: number;
  totalLessons: number;
  percent: number | null;
};

export type NearestUpcomingClass = {
  courseId: string;
  courseSlug: string;
  courseTitle: string;
  sessionId: string;
  sessionTitle: string;
  startsAt: Date;
  durationMinutes: number;
  status: string;
};

export type StudentDashboardLearningAggregates = {
  progressByCourseId: Map<string, CourseProgressRow>;
  aggregateLessons: { completed: number; total: number; percent: number | null };
  nearestUpcoming: NearestUpcomingClass | null;
  completedLessonIdsByCourseId: Map<string, string[]>;
};

function buildSessionWhere(enrollments: EnrollmentCourseRef[]) {
  if (enrollments.length === 0) return null;
  return {
    OR: enrollments.map((e) => ({
      courseId: e.course.id,
      isPublished: true,
      ...(e.batch?.id
        ? { OR: [{ batchId: e.batch.id }, { batchId: null }] }
        : {}),
    })),
  };
}

/** Batched progress + nearest upcoming class for the student dashboard (no N+1). */
export async function getStudentDashboardLearningAggregates(
  userId: string,
  enrollments: EnrollmentCourseRef[],
  now: Date = new Date(),
): Promise<StudentDashboardLearningAggregates> {
  const courseIds = enrollments.map((e) => e.course.id);
  const empty: StudentDashboardLearningAggregates = {
    progressByCourseId: new Map(),
    aggregateLessons: { completed: 0, total: 0, percent: null },
    nearestUpcoming: null,
    completedLessonIdsByCourseId: new Map(),
  };
  if (courseIds.length === 0) {
    return empty;
  }

  const sessionWhere = buildSessionWhere(enrollments);
  const allLessonIds = enrollments.flatMap((e) =>
    e.course.modules.flatMap((m) => m.lessons.map((l) => l.id)),
  );

  const [completedProgress, sessions] = await Promise.all([
    allLessonIds.length > 0
      ? prisma.lessonProgress.findMany({
          where: { userId, lessonId: { in: allLessonIds } },
          select: { lessonId: true },
        })
      : Promise.resolve([]),
    sessionWhere
      ? prisma.classSession.findMany({
          where: sessionWhere,
          orderBy: { startsAt: "asc" },
          take: 100,
          select: {
            id: true,
            title: true,
            startsAt: true,
            durationMinutes: true,
            status: true,
            courseId: true,
          },
        })
      : Promise.resolve([]),
  ]);

  const completedSet = new Set(completedProgress.map((p: { lessonId: string }) => p.lessonId));
  const progressByCourseId = new Map<string, CourseProgressRow>();
  const completedLessonIdsByCourseId = new Map<string, string[]>();

  let aggCompleted = 0;
  let aggTotal = 0;

  for (const enrollment of enrollments) {
    const ids = enrollment.course.modules.flatMap((m) => m.lessons.map((l) => l.id));
    const courseCompleted = ids.filter((id) => completedSet.has(id));
    completedLessonIdsByCourseId.set(enrollment.course.id, courseCompleted);
    const snapshot = computeCourseProgress(enrollment.course.modules, courseCompleted);
    progressByCourseId.set(enrollment.course.id, {
      courseId: enrollment.course.id,
      courseSlug: enrollment.course.slug,
      completedCount: snapshot.completedCount,
      totalLessons: snapshot.totalLessons,
      percent: snapshot.percent,
    });
    aggCompleted += snapshot.completedCount;
    aggTotal += snapshot.totalLessons;
  }

  const aggregatePercent =
    aggTotal > 0 ? Math.min(100, Math.round((aggCompleted / aggTotal) * 100)) : null;

  const courseMeta = new Map(
    enrollments.map((e) => [e.course.id, { slug: e.course.slug, title: e.course.title }]),
  );
  type DashboardSession = (typeof sessions)[number];
  const nearest = pickNearestUpcomingClassSession<DashboardSession>(sessions, now);
  let nearestUpcoming: NearestUpcomingClass | null = null;
  if (nearest) {
    const meta = courseMeta.get(nearest.courseId);
    if (meta) {
      nearestUpcoming = {
        courseId: nearest.courseId,
        courseSlug: meta.slug,
        courseTitle: meta.title,
        sessionId: nearest.id,
        sessionTitle: nearest.title,
        startsAt: nearest.startsAt,
        durationMinutes: nearest.durationMinutes,
        status: nearest.status,
      };
    }
  }

  return {
    progressByCourseId,
    aggregateLessons: { completed: aggCompleted, total: aggTotal, percent: aggregatePercent },
    nearestUpcoming,
    completedLessonIdsByCourseId,
  };
}

export { pickContinueLearningTarget, filterUpcomingClassSessions };