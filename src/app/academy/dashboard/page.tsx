import type { Metadata } from "next";
import { OptimizedImage } from "@/components/shared/OptimizedImage";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarClock,
  CreditCard,
  Download,
  GraduationCap,
  UserCog,
  Video,
} from "lucide-react";
import { CardArrow } from "@/components/home/SectionHeading";
import { RollingText } from "@/components/motion/RollingText";
import { requireUser } from "@/lib/auth/guards";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { getStudentPortalOverview } from "@/modules/academy/academy.repo";
import { getAcademyCourseCover } from "@/modules/academy/academy-course.marketing";
import { AdminStatCard } from "@/components/admin/AdminDashboardUi";
import { AcademyCourseProgress } from "@/components/academy/AcademyCourseProgress";
import {
  continueLearningHref,
  continueLearningLabel,
  pickContinueLearningTarget,
} from "@/modules/academy/course-progress";
import { getStudentDashboardLearningAggregates } from "@/modules/academy/student-dashboard-learning";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Courses — Veyomint Academy",
  robots: NOINDEX_ROBOTS,
};

function formatSessionDate(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export default async function AcademyDashboardPage() {
  let session;
  try {
    session = await requireUser();
  } catch {
    redirect("/login?callbackUrl=/academy/dashboard");
  }

  const { enrollments, announcements, pendingInvoices, primaryAcademy } =
    await getStudentPortalOverview(session.user.id, session.user.academyId);

  const learning = await getStudentDashboardLearningAggregates(session.user.id, enrollments);

  const displayName = session.user.name?.trim() || "Student";
  const firstName = displayName.split(/\s+/)[0] ?? displayName;
  const hasEnrollment = enrollments.length > 0;

  const quickLinks = [
    { href: "/academy/billing", icon: CreditCard, label: "Fees & receipts", badge: pendingInvoices },
    { href: "/academy/profile", icon: UserCog, label: "Profile & security", badge: 0 },
    { href: "/store/account", icon: Download, label: "Store downloads", badge: 0 },
  ];

  const stats = [
    {
      label: "Enrolled courses",
      value: String(enrollments.length),
      icon: "book" as const,
      tone: "creative" as const,
    },
    {
      label: "Lessons completed",
      value:
        learning.aggregateLessons.total > 0
          ? `${learning.aggregateLessons.completed}/${learning.aggregateLessons.total}`
          : "—",
      icon: "book" as const,
      tone: "neutral" as const,
    },
    {
      label: "Pending invoices",
      value: String(pendingInvoices),
      icon: "rupee" as const,
      tone: "tech" as const,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-[var(--font-jetbrains-mono)] tracking-wider text-[var(--text-muted)] uppercase">
            {primaryAcademy?.name ?? "Veyomint Academy"}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
            Welcome back, {firstName}.
          </h1>
          <p className="mt-2 max-w-xl text-sm text-[var(--text-secondary)]">
            {hasEnrollment
              ? "Pick up where you left off or check your next live class."
              : "Explore courses to enroll in a batch and unlock your workspace."}
          </p>
        </div>
        <Link
          href="/academy"
          className={
            hasEnrollment
              ? "inline-flex h-10 items-center gap-2 self-start rounded-lg border border-[var(--border-medium)] px-4 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--text-primary)]"
              : "group inline-flex h-11 items-center gap-2 self-start rounded-xl bg-[var(--accent-creative)] px-5 text-sm font-semibold text-[var(--text-inverse)]"
          }
        >
          <RollingText>{hasEnrollment ? "Browse courses" : "Explore courses"}</RollingText>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <AdminStatCard key={s.label} label={s.label} value={s.value} icon={s.icon} tone={s.tone} />
        ))}
      </div>

      {learning.nearestUpcoming ? (
        <section
          aria-labelledby="next-class-heading"
          className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 id="next-class-heading" className="flex items-center gap-2 text-lg font-semibold">
                <Video className="h-5 w-5 text-[var(--accent-creative-ink)]" aria-hidden="true" />
                Next live class
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">{learning.nearestUpcoming.courseTitle}</p>
              <p className="mt-2 text-base font-medium text-[var(--text-primary)]">
                {learning.nearestUpcoming.sessionTitle}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[var(--text-secondary)]">
                <CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" />
                {formatSessionDate(learning.nearestUpcoming.startsAt)} IST ·{" "}
                {learning.nearestUpcoming.durationMinutes} min ·{" "}
                <span className="rounded-full bg-[var(--accent-creative-bg)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-creative-ink)]">
                  {learning.nearestUpcoming.status}
                </span>
              </p>
            </div>
            <Link
              href={`/academy/dashboard/${learning.nearestUpcoming.courseSlug}`}
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)]"
            >
              Open course workspace
            </Link>
          </div>
        </section>
      ) : hasEnrollment ? (
        <p className="mt-8 rounded-xl border border-dashed border-[var(--border-medium)] px-4 py-3 text-sm text-[var(--text-muted)]">
          No upcoming live classes on your schedule right now.
        </p>
      ) : null}

      <section aria-labelledby="my-courses" className="mt-10">
        <h2 id="my-courses" className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
          Your courses
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-[var(--text-secondary)]">
          Batch communities, live classes, and lesson checklists live in each course workspace.
        </p>

        {!hasEnrollment ? (
          <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-dashed border-[var(--border-medium)] p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-creative-bg)] text-[var(--accent-creative-ink)]">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-lg font-medium text-[var(--text-primary)]">No enrollments yet</h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Enroll to unlock your batch, communities, and live classes.
                </p>
              </div>
            </div>
            <Link
              href="/academy"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--border-medium)] px-4 text-sm font-semibold"
            >
              Explore courses <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {enrollments.map(({ id, academy, batch, course }) => {
              const progress = learning.progressByCourseId.get(course.id);
              const completedIds = learning.completedLessonIdsByCourseId.get(course.id) ?? [];
              const continueTarget = pickContinueLearningTarget(course.modules, completedIds);
              const continueHref = continueLearningHref(course.slug, continueTarget);
              const continueLabel = continueLearningLabel(continueTarget);
              const coverSrc = getAcademyCourseCover(course.slug, course.thumbnailUrl);

              return (
                <article
                  key={id}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--border-medium)]"
                >
                  {coverSrc ? (
                    <div className="relative aspect-[2/1] overflow-hidden border-b border-[var(--border-subtle)]">
                      <OptimizedImage
                        src={coverSrc}
                        alt=""
                        imageType="course-thumbnail"
                        fill
                        sizes="(max-width: 768px) 100vw, 640px"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    </div>
                  ) : null}
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <p className="font-[var(--font-jetbrains-mono)] text-[11px] tracking-wider text-[var(--text-muted)] uppercase">
                      {academy.name} · {batch?.name ?? "Founding cohort"}
                    </p>
                    <h3 className="mt-2 text-xl font-semibold tracking-[-0.02em]">
                      <Link href={`/academy/dashboard/${course.slug}`} className="after:absolute after:inset-0">
                        {course.title}
                      </Link>
                    </h3>
                    {course.subtitle ? (
                      <p className="mt-1 text-sm text-[var(--text-secondary)] line-clamp-2">{course.subtitle}</p>
                    ) : null}
                    {progress ? (
                      <AcademyCourseProgress
                        compact
                        completedCount={progress.completedCount}
                        totalLessons={progress.totalLessons}
                        percent={progress.percent}
                      />
                    ) : null}
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                      <Link
                        href={continueHref}
                        className="relative z-[1] inline-flex h-9 items-center rounded-lg bg-[var(--accent-creative)] px-3 text-xs font-semibold text-[var(--text-inverse)]"
                      >
                        {continueLabel}
                      </Link>
                      <CardArrow>
                        <ArrowUpRight className="h-4 w-4" />
                      </CardArrow>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {announcements.length > 0 ? (
        <section aria-labelledby="announcements" className="mt-10">
          <h2 id="announcements" className="flex items-center gap-2 text-lg font-semibold">
            <Bell className="h-5 w-5 text-[var(--text-muted)]" aria-hidden="true" />
            Announcements
          </h2>
          <ul className="mt-4 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            {announcements.map((a) => (
              <li key={a.id} className="py-4 sm:grid sm:grid-cols-[1fr_auto] sm:gap-6">
                <div>
                  <p className="font-medium text-[var(--text-primary)]">
                    {a.isPinned ? (
                      <span aria-label="Pinned" className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent-creative)]" />
                    ) : null}
                    {a.title}
                  </p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{a.body}</p>
                </div>
                <p className="mt-2 font-[var(--font-jetbrains-mono)] text-xs text-[var(--text-muted)] sm:mt-0 sm:text-right">
                  {a.academy?.name ?? "Veyomint"}
                  {a.publishedAt ? (
                    <span className="mt-1 block">
                      {new Date(a.publishedAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  ) : null}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <nav aria-label="Account shortcuts" className="mt-10 grid gap-2 sm:grid-cols-3">
        {quickLinks.map((q) => (
          <Link
            key={q.href}
            href={q.href}
            className="group flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 transition-colors hover:border-[var(--border-medium)]"
          >
            <q.icon className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[var(--accent-creative-ink)]" aria-hidden="true" />
            <span className="flex-1 text-sm font-medium">{q.label}</span>
            {q.badge > 0 ? (
              <span className="rounded-full bg-[var(--accent-creative-bg)] px-2 py-0.5 font-[var(--font-jetbrains-mono)] text-xs text-[var(--accent-creative-ink)]">
                {q.badge} due
              </span>
            ) : null}
            <ArrowRight className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
          </Link>
        ))}
      </nav>
    </div>
  );
}