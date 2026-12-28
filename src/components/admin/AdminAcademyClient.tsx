"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

interface CourseItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  descriptionMd: string;
  priceMinor: number;
  currency: string;
  durationLabel: string;
  scheduleSummary: string;
  instructorName: string;
  isEnrollmentOpen: boolean;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  communityLink: {
    whatsappInviteUrl: string | null;
    telegramInviteUrl: string | null;
    communityNotes: string | null;
  } | null;
}

interface ClassItem {
  id: string;
  courseId: string;
  title: string;
  startsAt: string;
  durationMinutes: number;
  platform: "ZOOM" | "GOOGLE_MEET" | "YOUTUBE_UNLISTED" | "CUSTOM";
  meetingUrl: string | null;
  passcode: string | null;
  recordingUrl: string | null;
  status: "SCHEDULED" | "LIVE" | "COMPLETED" | "CANCELLED";
  course: { title: string };
  batch: { name: string; code: string } | null;
}

function formatClassSessionWhen(startsAt: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(startsAt));
}

interface EnrollmentItem {
  id: string;
  status: string;
  source: string;
  user: { name: string; email: string };
  course: { id: string; title: string };
}

const INPUT_CLASS =
  "mt-1 block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]";

export function AdminAcademyClient({
  courses,
  classes,
  enrollments,
}: {
  courses: CourseItem[];
  classes: ClassItem[];
  enrollments: EnrollmentItem[];
}) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Course creation state
  const [courseSlug, setCourseSlug] = useState("");
  const [courseTitle, setCourseTitle] = useState("");
  const [courseSubtitle, setCourseSubtitle] = useState("");
  const [coursePriceInr, setCoursePriceInr] = useState("2999");
  const [courseSchedule, setCourseSchedule] = useState("Mon, Wed, Fri • 8:00 PM IST");

  // Community link state
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id ?? "");
  const initialCommunity = courses.find((c) => c.id === (courses[0]?.id ?? ""))?.communityLink;
  const [whatsappUrl, setWhatsappUrl] = useState(initialCommunity?.whatsappInviteUrl ?? "");
  const [telegramUrl, setTelegramUrl] = useState(initialCommunity?.telegramInviteUrl ?? "");
  const [communityNotes, setCommunityNotes] = useState(initialCommunity?.communityNotes ?? "");
  const [rotateLinks, setRotateLinks] = useState(false);

  // Class session state
  const [classTitle, setClassTitle] = useState("");
  const [classStart, setClassStart] = useState("");
  const [meetingUrl, setMeetingUrl] = useState("");
  const [passcode, setPasscode] = useState("");

  // Manual enrollment state
  const [studentEmail, setStudentEmail] = useState("");
  const [enrollAction, setEnrollAction] = useState<"GRANT" | "REVOKE">("GRANT");
  const [enrollReason, setEnrollReason] = useState("");

  async function runAction(fn: () => Promise<Response>, successMsg: string) {
    setFeedback(null);
    setError(null);
    try {
      const res = await fn();
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Operation failed.");
        return;
      }
      setFeedback(successMsg);
      router.refresh();
    } catch {
      setError("Network error while updating Academy.");
    }
  }

  function handleCourseSelection(id: string) {
    setSelectedCourseId(id);
    const match = courses.find((c) => c.id === id)?.communityLink;
    setWhatsappUrl(match?.whatsappInviteUrl ?? "");
    setTelegramUrl(match?.telegramInviteUrl ?? "");
    setCommunityNotes(match?.communityNotes ?? "");
  }

  return (
    <div className="space-y-8">
      {feedback && (
        <div role="status" className="rounded-xl border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] p-3 text-sm text-[var(--accent-creative-ink)]">
          {feedback}
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-red-400/40 bg-red-500/10 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {/* 0. Existing Courses Quick Controls */}
      {courses.length > 0 && (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h2 className="text-lg font-bold">Published &amp; Draft Courses</h2>
          <div className="mt-4 space-y-2.5 text-xs">
            {courses.map((course) => {
              const missingLinks =
                !course.communityLink?.whatsappInviteUrl &&
                !course.communityLink?.telegramInviteUrl;
              return (
                <div
                  key={course.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-3.5"
                >
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{course.title}</p>
                    <p className="text-[var(--text-muted)]">
                      /{course.slug} • {(course.priceMinor / 100).toFixed(0)} {course.currency} • {course.status}
                    </p>
                    {course.status === "PUBLISHED" && missingLinks && (
                      <p className="mt-1 font-medium text-amber-500">
                        Missing WhatsApp &amp; Telegram invite URLs — add live links below before opening enrollment.
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!course.isEnrollmentOpen && course.status === "PUBLISHED" && missingLinks) {
                        setError(
                          `Add at least one live WhatsApp or Telegram invite link for "${course.title}" before opening enrollment.`,
                        );
                        return;
                      }
                      runAction(
                        () =>
                          fetch(`/api/admin/academy/courses/${course.id}`, {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              slug: course.slug,
                              title: course.title,
                              subtitle: course.subtitle,
                              descriptionMd: course.descriptionMd,
                              priceMinor: course.priceMinor,
                              currency: course.currency,
                              durationLabel: course.durationLabel,
                              scheduleSummary: course.scheduleSummary,
                              instructorName: course.instructorName,
                              isEnrollmentOpen: !course.isEnrollmentOpen,
                              status: course.status,
                            }),
                          }),
                        `Enrollment ${!course.isEnrollmentOpen ? "opened" : "closed"} for ${course.title}.`,
                      );
                    }}
                    className="rounded-lg border border-[var(--border-medium)] px-3 py-1.5 font-medium hover:bg-white/5"
                  >
                    {course.isEnrollmentOpen ? "Close Enrollment" : "Open Enrollment"}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 1. Create Course */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="text-lg font-bold">Create New Animation Course</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runAction(
              () =>
                fetch("/api/admin/academy/courses", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    slug: courseSlug,
                    title: courseTitle,
                    subtitle: courseSubtitle,
                    descriptionMd: courseSubtitle,
                    priceMinor: Math.round(Number(coursePriceInr) * 100),
                    currency: "INR",
                    durationLabel: "8 Weeks • Live + Recorded",
                    scheduleSummary: courseSchedule,
                    instructorName: "Sandeep Singh (ToonAcharya)",
                    isEnrollmentOpen: true,
                    status: "PUBLISHED",
                  }),
                }),
              "Course published to Veyomint Academy.",
            );
          }}
          className="mt-4 grid gap-3 sm:grid-cols-2"
        >
          <div>
            <label htmlFor="academy-new-course-slug" className="text-xs text-[var(--text-secondary)]">
              Slug
            </label>
            <input
              id="academy-new-course-slug"
              name="slug"
              required
              value={courseSlug}
              onChange={(e) => setCourseSlug(e.target.value)}
              placeholder="2d-rigging-bootcamp"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="academy-new-course-title" className="text-xs text-[var(--text-secondary)]">
              Title
            </label>
            <input
              id="academy-new-course-title"
              name="title"
              required
              value={courseTitle}
              onChange={(e) => setCourseTitle(e.target.value)}
              placeholder="2D Character Rigging Bootcamp"
              className={INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="academy-new-course-subtitle" className="text-xs text-[var(--text-secondary)]">
              Subtitle
            </label>
            <input
              id="academy-new-course-subtitle"
              name="subtitle"
              required
              value={courseSubtitle}
              onChange={(e) => setCourseSubtitle(e.target.value)}
              placeholder="Practical rigging & lip-sync workshop"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="academy-new-course-price-inr" className="text-xs text-[var(--text-secondary)]">
              Price (INR)
            </label>
            <input
              id="academy-new-course-price-inr"
              name="priceInr"
              type="number"
              min="0"
              required
              value={coursePriceInr}
              onChange={(e) => setCoursePriceInr(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="academy-new-course-schedule" className="text-xs text-[var(--text-secondary)]">
              Schedule Summary
            </label>
            <input
              id="academy-new-course-schedule"
              name="scheduleSummary"
              required
              value={courseSchedule}
              onChange={(e) => setCourseSchedule(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <button
            type="submit"
            className="sm:col-span-2 rounded-lg bg-[var(--accent-creative)] px-4 py-2.5 text-xs font-semibold text-[var(--text-inverse)]"
          >
            Publish Course
          </button>
        </form>
      </section>

      {/* 2. WhatsApp & Telegram Community Links + Regular Classes */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h2 className="text-lg font-bold">WhatsApp &amp; Telegram Community Links</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!selectedCourseId) return;
              runAction(
                () =>
                  fetch(`/api/admin/academy/courses/${selectedCourseId}/community`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      whatsappInviteUrl: whatsappUrl || null,
                      telegramInviteUrl: telegramUrl || null,
                      communityNotes: communityNotes || null,
                      rotate: rotateLinks,
                    }),
                  }),
                "Community invite links saved.",
              );
            }}
            className="mt-4 space-y-3"
          >
            <div>
              <label htmlFor="academy-community-course" className="text-xs text-[var(--text-secondary)]">
                Target Course
              </label>
              <select
                id="academy-community-course"
                name="courseId"
                value={selectedCourseId}
                onChange={(e) => handleCourseSelection(e.target.value)}
                className={INPUT_CLASS}
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="academy-community-whatsapp" className="text-xs text-[var(--text-secondary)]">
                WhatsApp Invite URL
              </label>
              <input
                id="academy-community-whatsapp"
                name="whatsappInviteUrl"
                type="url"
                value={whatsappUrl}
                onChange={(e) => setWhatsappUrl(e.target.value)}
                placeholder="https://chat.whatsapp.com/..."
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="academy-community-telegram" className="text-xs text-[var(--text-secondary)]">
                Telegram Invite URL
              </label>
              <input
                id="academy-community-telegram"
                name="telegramInviteUrl"
                type="url"
                value={telegramUrl}
                onChange={(e) => setTelegramUrl(e.target.value)}
                placeholder="https://t.me/+..."
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="academy-community-notes" className="text-xs text-[var(--text-secondary)]">
                Batch Notes
              </label>
              <input
                id="academy-community-notes"
                name="communityNotes"
                value={communityNotes}
                onChange={(e) => setCommunityNotes(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                id="academy-community-rotate"
                name="rotateLinks"
                type="checkbox"
                checked={rotateLinks}
                onChange={(e) => setRotateLinks(e.target.checked)}
              />
              Record link rotation timestamp
            </label>
            <button
              type="submit"
              className="w-full rounded-lg bg-[var(--accent-creative)] px-4 py-2.5 text-xs font-semibold text-[var(--text-inverse)]"
            >
              Save Community Links
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h2 className="text-lg font-bold">Schedule Regular Class Session</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!selectedCourseId) return;
              runAction(
                () =>
                  fetch("/api/admin/academy/classes", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      courseId: selectedCourseId,
                      title: classTitle,
                      startsAt: classStart,
                      durationMinutes: 60,
                      platform: "GOOGLE_MEET",
                      meetingUrl: meetingUrl || null,
                      passcode: passcode || null,
                      isPublished: true,
                      status: "SCHEDULED",
                    }),
                  }),
                "Class session scheduled.",
              );
            }}
            className="mt-4 space-y-3"
          >
            <div>
              <label htmlFor="academy-class-title" className="text-xs text-[var(--text-secondary)]">
                Session Title
              </label>
              <input
                id="academy-class-title"
                name="classTitle"
                required
                value={classTitle}
                onChange={(e) => setClassTitle(e.target.value)}
                placeholder="Week 2: Walk Cycle Keyframes"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="academy-class-start" className="text-xs text-[var(--text-secondary)]">
                Starts At (Local ISO)
              </label>
              <input
                id="academy-class-start"
                name="startsAt"
                type="datetime-local"
                required
                value={classStart}
                onChange={(e) => setClassStart(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="academy-class-meeting-url" className="text-xs text-[var(--text-secondary)]">
                Live Meeting URL
              </label>
              <input
                id="academy-class-meeting-url"
                name="meetingUrl"
                type="url"
                value={meetingUrl}
                onChange={(e) => setMeetingUrl(e.target.value)}
                placeholder="https://meet.google.com/..."
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="academy-class-passcode" className="text-xs text-[var(--text-secondary)]">
                Passcode (optional)
              </label>
              <input
                id="academy-class-passcode"
                name="passcode"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-[var(--accent-creative)] px-4 py-2.5 text-xs font-semibold text-[var(--text-inverse)]"
            >
              Add Class Session
            </button>
          </form>

          {classes.length > 0 && (
            <div className="mt-5 space-y-2 border-t border-[var(--border-subtle)] pt-4 text-xs">
              {classes.slice(0, 8).map((cls) => (
                <div key={cls.id} className="flex items-start justify-between gap-2">
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-[var(--text-primary)]">{cls.title}</span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-[var(--text-muted)]">
                      {cls.course.title}
                      {cls.batch ? ` · ${cls.batch.name} (${cls.batch.code})` : ""}
                      {" · "}
                      {formatClassSessionWhen(cls.startsAt)} · {cls.durationMinutes}m
                    </span>
                  </span>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-[var(--text-muted)]">{cls.status}</span>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(
                          () =>
                            fetch(`/api/admin/academy/classes/${cls.id}`, {
                              method: "DELETE",
                            }),
                          `Deleted session "${cls.title}".`,
                        )
                      }
                      className="rounded border border-red-400/30 px-2 py-0.5 text-[11px] text-red-300 hover:bg-red-500/10"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 3. Manual Enrollment Grant / Revoke */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="text-lg font-bold">Student Enrollments &amp; Manual Access</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!selectedCourseId) return;
            runAction(
              () =>
                fetch("/api/admin/academy/enrollments", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    userEmail: studentEmail,
                    courseId: selectedCourseId,
                    action: enrollAction,
                    reason: enrollReason,
                  }),
                }),
              `Enrollment ${enrollAction === "GRANT" ? "granted" : "revoked"} and logged.`,
            );
          }}
          className="mt-4 grid gap-3 sm:grid-cols-4"
        >
          <input
            type="email"
            required
            value={studentEmail}
            onChange={(e) => setStudentEmail(e.target.value)}
            placeholder="student@example.com"
            className={INPUT_CLASS}
          />
          <select
            value={enrollAction}
            onChange={(e) => setEnrollAction(e.target.value as "GRANT" | "REVOKE")}
            className={INPUT_CLASS}
          >
            <option value="GRANT">GRANT</option>
            <option value="REVOKE">REVOKE</option>
          </select>
          <input
            required
            minLength={3}
            value={enrollReason}
            onChange={(e) => setEnrollReason(e.target.value)}
            placeholder="Audit reason (e.g. Offline bank transfer)"
            className={INPUT_CLASS}
          />
          <button
            type="submit"
            className="mt-1 rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)]"
          >
            Apply Access Change
          </button>
        </form>

        <div className="mt-5 space-y-2 text-xs">
          {enrollments.map((enr) => (
            <div
              key={enr.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-3"
            >
              <span>
                <strong>{enr.user.name}</strong> ({enr.user.email}) → {enr.course.title}
              </span>
              <span className="text-[var(--text-muted)]">
                {enr.status} • {enr.source}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
