import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Calendar, ExternalLink, FileDown, MessageCircle, PlayCircle, Send, Video } from "lucide-react";
import { ForbiddenError, NotFoundError, UnauthorizedError } from "@/lib/http";
import { toSafeExternalUrl } from "@/lib/url";
import { getEnrolledCourseWorkspace } from "@/modules/academy/academy.repo";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { StudentWorkspaceInteractive } from "@/components/academy/StudentWorkspaceInteractive";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Course Workspace — Veyomint Academy",
  robots: NOINDEX_ROBOTS,
};

function formatSessionDate(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export default async function EnrolledCourseWorkspacePage({
  params,
}: {
  params: Promise<{ courseSlug: string }>;
}) {
  const { courseSlug } = await params;

  let workspace;
  try {
    workspace = await getEnrolledCourseWorkspace(courseSlug);
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      redirect(`/login?callbackUrl=${encodeURIComponent(`/academy/dashboard/${courseSlug}`)}`);
    }
    if (err instanceof ForbiddenError) {
      redirect(`/academy/courses/${courseSlug}`);
    }
    if (err instanceof NotFoundError) {
      notFound();
    }
    throw err;
  }

  const {
    course,
    academy,
    batch,
    community,
    classSessions,
    completedLessonIds,
    studyMaterials,
    attendanceRecords,
    assignments,
    assessments,
    certificate,
  } = workspace;
  const safeWhatsappUrl = toSafeExternalUrl(community.whatsappInviteUrl);
  const safeTelegramUrl = toSafeExternalUrl(community.telegramInviteUrl);
  const upcomingSessions = classSessions.filter(
    (s) => s.status === "SCHEDULED" || s.status === "LIVE",
  );
  const pastSessions = classSessions.filter((s) => s.status === "COMPLETED");
  const presentCount = attendanceRecords.filter(
    (a) => a.status === "PRESENT" || a.status === "LATE",
  ).length;

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/academy/dashboard"
        className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-creative-ink)] hover:underline"
      >
        ← My Courses
      </Link>

      <div className="mt-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-[var(--accent-creative-bg)] px-3 py-1 font-semibold text-[var(--accent-creative-ink)]">
            {academy.name}
          </span>
          <span className="rounded-full bg-[var(--accent-tech-bg)] px-3 py-1 font-semibold text-[var(--accent-tech-ink)]">
            Batch: {batch?.name ?? "Founding Cohort"}
          </span>
        </div>
        <h1 className="mt-3 text-3xl font-bold">{course.title}</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Instructor: {batch?.instructorName ?? course.instructorName} •{" "}
          {batch?.scheduleSummary ?? course.scheduleSummary}
        </p>
      </div>

      {/* 1. Community Access Strip (WhatsApp + Telegram) */}
      <section className="mt-8 grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border-creative)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-center gap-3">
            <MessageCircle className="h-6 w-6 text-[var(--accent-creative-ink)]" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold">WhatsApp Community</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Daily batch updates, critique, and direct peer support
              </p>
            </div>
          </div>
          {safeWhatsappUrl ? (
            <a
              href={safeWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)]"
            >
              Join WhatsApp Community <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          ) : (
            <p className="mt-4 text-xs text-[var(--text-muted)]">
              WhatsApp invite link will appear here once published by your instructor.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--border-tech)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-center gap-3">
            <Send className="h-6 w-6 text-[var(--accent-tech-ink)]" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold">Telegram Community</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Announcements, project asset packs, and community channel
              </p>
            </div>
          </div>
          {safeTelegramUrl ? (
            <a
              href={safeTelegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--accent-tech)] px-4 text-sm font-semibold text-[var(--bg-canvas)]"
            >
              Join Telegram Community <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          ) : (
            <p className="mt-4 text-xs text-[var(--text-muted)]">
              Telegram invite link will appear here once published by your instructor.
            </p>
          )}
        </div>
      </section>

      {community.communityNotes &&
        !community.communityNotes.includes("/admin/academy") && (
          <p className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs text-[var(--text-secondary)]">
            <strong>Batch note:</strong> {community.communityNotes}
          </p>
        )}

      {/* 2. Regular Classes (Live Schedule & Recordings) */}
      <section className="mt-10 space-y-6">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <Video className="h-5 w-5 text-[var(--accent-creative-ink)]" aria-hidden="true" />
            Upcoming Regular Classes
          </h2>
          {upcomingSessions.length === 0 ? (
            <p className="mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-sm text-[var(--text-muted)]">
              No upcoming live sessions scheduled right now. Check the WhatsApp/Telegram community for the next session announcement.
            </p>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {upcomingSessions.map((session) => (
                <div
                  key={session.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[var(--accent-tech-ink)]">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatSessionDate(session.startsAt)} IST ({session.durationMinutes} min)
                    </span>
                    <span className="rounded-full bg-[var(--accent-creative-bg)] px-2.5 py-0.5 font-semibold text-[var(--accent-creative-ink)]">
                      {session.status}
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-semibold">{session.title}</h3>
                  {session.description && (
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{session.description}</p>
                  )}
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {toSafeExternalUrl(session.meetingUrl) ? (
                      <a
                        href={toSafeExternalUrl(session.meetingUrl) ?? "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)]"
                      >
                        Join Live Class <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="text-xs text-[var(--text-muted)]">
                        Meeting link will be posted before class starts.
                      </span>
                    )}
                    {session.passcode && (
                      <span className="font-[var(--font-jetbrains-mono)] text-xs text-[var(--text-secondary)]">
                        Passcode: {session.passcode}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {pastSessions.length > 0 && (
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <PlayCircle className="h-5 w-5 text-[var(--accent-tech-ink)]" aria-hidden="true" />
              Recorded Classes &amp; Resources
            </h2>
            <div className="mt-4 space-y-3">
              {pastSessions.map((session) => (
                <div
                  key={session.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="text-sm font-semibold">{session.title}</h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      {formatSessionDate(session.startsAt)} IST
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {toSafeExternalUrl(session.recordingUrl) && (
                      <a
                        href={toSafeExternalUrl(session.recordingUrl) ?? "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-tech)] bg-[var(--accent-tech-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-tech-ink)]"
                      >
                        <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" /> Watch Replay
                      </a>
                    )}
                    {toSafeExternalUrl(session.resourcesUrl) && (
                      <a
                        href={toSafeExternalUrl(session.resourcesUrl) ?? "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-medium)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)]"
                      >
                        <FileDown className="h-3.5 w-3.5" aria-hidden="true" /> Project Files
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 3. Interactive Progress, Materials, Assignments, Assessments & Certificate */}
      <section className="mt-10">
        <StudentWorkspaceInteractive
          academyId={academy.id}
          modules={course.modules}
          initialCompletedIds={completedLessonIds}
          studyMaterials={studyMaterials}
          assignments={assignments}
          assessments={assessments}
          attendanceCount={{ present: presentCount, total: attendanceRecords.length }}
          certificate={certificate}
        />
      </section>
    </main>
  );
}
