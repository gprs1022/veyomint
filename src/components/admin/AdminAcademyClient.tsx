"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AdminImageUrlField } from "@/components/admin/AdminImageUrlField";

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
  thumbnailUrl: string;
  maxSeats: number | null;
  sortOrder: number;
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
  resourcesUrl: string | null;
  isPublished: boolean;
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

const DEFAULT_INSTRUCTOR = "Pradeep Singh";

function toDatetimeLocalValue(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function courseToPayload(course: CourseItem) {
  return {
    slug: course.slug,
    title: course.title,
    subtitle: course.subtitle,
    descriptionMd: course.descriptionMd,
    thumbnailUrl: course.thumbnailUrl,
    priceMinor: course.priceMinor,
    currency: course.currency,
    durationLabel: course.durationLabel,
    scheduleSummary: course.scheduleSummary,
    instructorName: course.instructorName,
    maxSeats: course.maxSeats,
    sortOrder: course.sortOrder,
    isEnrollmentOpen: course.isEnrollmentOpen,
    status: course.status,
  };
}

function classToPayload(cls: ClassItem) {
  return {
    courseId: cls.courseId,
    title: cls.title,
    startsAt: cls.startsAt,
    durationMinutes: cls.durationMinutes,
    platform: cls.platform,
    meetingUrl: cls.meetingUrl,
    passcode: cls.passcode,
    recordingUrl: cls.recordingUrl,
    resourcesUrl: cls.resourcesUrl,
    isPublished: cls.isPublished,
    status: cls.status,
  };
}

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
  const [courseDescriptionMd, setCourseDescriptionMd] = useState("");
  const [coursePriceInr, setCoursePriceInr] = useState("2999");
  const [courseSchedule, setCourseSchedule] = useState("Mon, Wed, Fri • 8:00 PM IST");
  const [courseDurationLabel, setCourseDurationLabel] = useState("8 Weeks • Live + Recorded");
  const [courseInstructor, setCourseInstructor] = useState(DEFAULT_INSTRUCTOR);
  const [courseCategory, setCourseCategory] = useState("animation");
  const [courseLevel, setCourseLevel] = useState("Beginner to Intermediate");
  const [courseThumbnailUrl, setCourseThumbnailUrl] = useState("/banner.png");
  const [coursePublishOnCreate, setCoursePublishOnCreate] = useState(false);
  const [courseOpenEnrollOnCreate, setCourseOpenEnrollOnCreate] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [courseEditDraft, setCourseEditDraft] = useState<CourseItem | null>(null);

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
  const [classDuration, setClassDuration] = useState("60");
  const [classPlatform, setClassPlatform] = useState<ClassItem["platform"]>("GOOGLE_MEET");
  const [meetingUrl, setMeetingUrl] = useState("");
  const [passcode, setPasscode] = useState("");
  const [classRecordingUrl, setClassRecordingUrl] = useState("");
  const [classResourcesUrl, setClassResourcesUrl] = useState("");
  const [classPublished, setClassPublished] = useState(true);
  const [editingClassId, setEditingClassId] = useState<string | null>(null);
  const [classEditDraft, setClassEditDraft] = useState<ClassItem | null>(null);

  // Manual enrollment state
  const [studentEmail, setStudentEmail] = useState("");
  const [enrollAction, setEnrollAction] = useState<"GRANT" | "REVOKE">("GRANT");
  const [enrollReason, setEnrollReason] = useState("");

  function resetCreateCourseForm() {
    setCourseSlug("");
    setCourseTitle("");
    setCourseSubtitle("");
    setCourseDescriptionMd("");
    setCoursePriceInr("2999");
    setCourseSchedule("Mon, Wed, Fri • 8:00 PM IST");
    setCourseDurationLabel("8 Weeks • Live + Recorded");
    setCourseInstructor(DEFAULT_INSTRUCTOR);
    setCourseCategory("animation");
    setCourseLevel("Beginner to Intermediate");
    setCourseThumbnailUrl("/banner.png");
    setCoursePublishOnCreate(false);
    setCourseOpenEnrollOnCreate(false);
  }

  async function runAction(
    fn: () => Promise<Response>,
    successMsg: string,
    onSuccess?: () => void,
  ) {
    setFeedback(null);
    setError(null);
    try {
      const res = await fn();
      const json = await res.json();
      if (!res.ok || !json.ok) {
        const details = Array.isArray(json?.error?.details)
          ? json.error.details
              .map((d: { path?: string; message?: string }) =>
                d.path ? `${d.path}: ${d.message}` : d.message,
              )
              .filter(Boolean)
              .join(" · ")
          : "";
        setError(details || json?.error?.message || "Operation failed.");
        return;
      }
      setFeedback(successMsg);
      onSuccess?.();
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
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCourseId(course.id);
                        setCourseEditDraft({ ...course });
                      }}
                      className="rounded-lg border border-[var(--border-medium)] px-3 py-1.5 font-medium hover:bg-white/5"
                    >
                      Edit
                    </button>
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
                                ...courseToPayload(course),
                                isEnrollmentOpen: !course.isEnrollmentOpen,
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
                </div>
              );
            })}
          </div>
        </section>
      )}

      {editingCourseId && courseEditDraft ? (
        <section className="rounded-2xl border border-[var(--border-tech)] bg-[var(--accent-tech-bg)]/30 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold">Edit course</h2>
            <button
              type="button"
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              onClick={() => {
                setEditingCourseId(null);
                setCourseEditDraft(null);
              }}
            >
              Cancel
            </button>
          </div>
          <form
            className="mt-4 grid gap-3 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              runAction(
                () =>
                  fetch(`/api/admin/academy/courses/${editingCourseId}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(courseToPayload(courseEditDraft)),
                  }),
                `Saved changes to "${courseEditDraft.title}".`,
              );
            }}
          >
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Slug</label>
              <input
                required
                value={courseEditDraft.slug}
                onChange={(e) =>
                  setCourseEditDraft((p) => (p ? { ...p, slug: e.target.value } : p))
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Status</label>
              <select
                value={courseEditDraft.status}
                onChange={(e) =>
                  setCourseEditDraft((p) =>
                    p ? { ...p, status: e.target.value as CourseItem["status"] } : p,
                  )
                }
                className={INPUT_CLASS}
              >
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-[var(--text-secondary)]">Title</label>
              <input
                required
                value={courseEditDraft.title}
                onChange={(e) =>
                  setCourseEditDraft((p) => (p ? { ...p, title: e.target.value } : p))
                }
                className={INPUT_CLASS}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-[var(--text-secondary)]">Subtitle</label>
              <input
                required
                value={courseEditDraft.subtitle}
                onChange={(e) =>
                  setCourseEditDraft((p) => (p ? { ...p, subtitle: e.target.value } : p))
                }
                className={INPUT_CLASS}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-[var(--text-secondary)]">Description (Markdown)</label>
              <textarea
                required
                rows={4}
                value={courseEditDraft.descriptionMd}
                onChange={(e) =>
                  setCourseEditDraft((p) => (p ? { ...p, descriptionMd: e.target.value } : p))
                }
                className={INPUT_CLASS}
              />
            </div>
            <div className="sm:col-span-2">
              <AdminImageUrlField
                id="academy-edit-course-thumbnail"
                label="Course thumbnail"
                folder="courses"
                value={courseEditDraft.thumbnailUrl}
                onChange={(thumbnailUrl) =>
                  setCourseEditDraft((p) => (p ? { ...p, thumbnailUrl } : p))
                }
                compactPreview
                onUploadMessage={setFeedback}
                onUploadError={setError}
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Duration label</label>
              <input
                required
                value={courseEditDraft.durationLabel}
                onChange={(e) =>
                  setCourseEditDraft((p) =>
                    p ? { ...p, durationLabel: e.target.value } : p,
                  )
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Schedule summary</label>
              <input
                required
                value={courseEditDraft.scheduleSummary}
                onChange={(e) =>
                  setCourseEditDraft((p) =>
                    p ? { ...p, scheduleSummary: e.target.value } : p,
                  )
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Price (INR)</label>
              <input
                type="number"
                min={0}
                required
                value={(courseEditDraft.priceMinor / 100).toString()}
                onChange={(e) =>
                  setCourseEditDraft((p) =>
                    p ? { ...p, priceMinor: Math.round(Number(e.target.value) * 100) } : p,
                  )
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Max seats (optional)</label>
              <input
                type="number"
                min={1}
                value={courseEditDraft.maxSeats ?? ""}
                onChange={(e) =>
                  setCourseEditDraft((p) =>
                    p
                      ? {
                          ...p,
                          maxSeats: e.target.value.trim() ? Number(e.target.value) : null,
                        }
                      : p,
                  )
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Instructor</label>
              <input
                required
                value={courseEditDraft.instructorName}
                onChange={(e) =>
                  setCourseEditDraft((p) =>
                    p ? { ...p, instructorName: e.target.value } : p,
                  )
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Sort order</label>
              <input
                type="number"
                min={0}
                value={courseEditDraft.sortOrder}
                onChange={(e) =>
                  setCourseEditDraft((p) =>
                    p ? { ...p, sortOrder: Number(e.target.value) } : p,
                  )
                }
                className={INPUT_CLASS}
              />
            </div>
            <button
              type="submit"
              className="sm:col-span-2 rounded-lg bg-[var(--accent-creative)] px-4 py-2.5 text-xs font-semibold text-[var(--text-inverse)]"
            >
              Save course
            </button>
          </form>
        </section>
      ) : null}

      {/* 1. Create Course */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="text-lg font-bold">Create New Animation Course</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const descriptionMd =
              courseDescriptionMd.trim().length >= 10
                ? courseDescriptionMd.trim()
                : courseSubtitle.trim();
            if (descriptionMd.length < 10) {
              setError("Description must be at least 10 characters (use description field or longer subtitle).");
              return;
            }
            runAction(
              () =>
                fetch("/api/admin/academy/courses", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    slug: courseSlug,
                    title: courseTitle,
                    subtitle: courseSubtitle,
                    descriptionMd,
                    category: courseCategory.trim(),
                    level: courseLevel.trim(),
                    thumbnailUrl: courseThumbnailUrl.trim() || "/banner.png",
                    priceMinor: Math.round(Number(coursePriceInr) * 100),
                    currency: "INR",
                    durationLabel: courseDurationLabel,
                    scheduleSummary: courseSchedule,
                    instructorName: courseInstructor.trim() || DEFAULT_INSTRUCTOR,
                    isEnrollmentOpen: courseOpenEnrollOnCreate,
                    status: coursePublishOnCreate ? "PUBLISHED" : "DRAFT",
                  }),
                }),
              coursePublishOnCreate
                ? "Course created and published."
                : "Course saved as draft.",
              resetCreateCourseForm,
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
          <div className="sm:col-span-2">
            <label htmlFor="academy-new-course-description" className="text-xs text-[var(--text-secondary)]">
              Description (Markdown, min 10 chars)
            </label>
            <textarea
              id="academy-new-course-description"
              rows={3}
              value={courseDescriptionMd}
              onChange={(e) => setCourseDescriptionMd(e.target.value)}
              placeholder="Full course overview for the public page"
              className={INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <AdminImageUrlField
              id="academy-new-course-thumbnail"
              label="Course thumbnail"
              folder="courses"
              value={courseThumbnailUrl}
              onChange={setCourseThumbnailUrl}
              compactPreview
              onUploadMessage={setFeedback}
              onUploadError={setError}
            />
          </div>
          <div>
            <label htmlFor="academy-new-course-category" className="text-xs text-[var(--text-secondary)]">
              Category
            </label>
            <input
              id="academy-new-course-category"
              required
              value={courseCategory}
              onChange={(e) => setCourseCategory(e.target.value)}
              placeholder="animation"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="academy-new-course-level" className="text-xs text-[var(--text-secondary)]">
              Level
            </label>
            <input
              id="academy-new-course-level"
              required
              value={courseLevel}
              onChange={(e) => setCourseLevel(e.target.value)}
              placeholder="Beginner to Intermediate"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="academy-new-course-instructor" className="text-xs text-[var(--text-secondary)]">
              Instructor
            </label>
            <input
              id="academy-new-course-instructor"
              required
              value={courseInstructor}
              onChange={(e) => setCourseInstructor(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="academy-new-course-duration" className="text-xs text-[var(--text-secondary)]">
              Duration label
            </label>
            <input
              id="academy-new-course-duration"
              required
              value={courseDurationLabel}
              onChange={(e) => setCourseDurationLabel(e.target.value)}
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
          <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={coursePublishOnCreate}
              onChange={(e) => setCoursePublishOnCreate(e.target.checked)}
            />
            Publish immediately (else DRAFT)
          </label>
          <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={courseOpenEnrollOnCreate}
              onChange={(e) => setCourseOpenEnrollOnCreate(e.target.checked)}
            />
            Open enrollment on create
          </label>
          <button
            type="submit"
            className="sm:col-span-2 rounded-lg bg-[var(--accent-creative)] px-4 py-2.5 text-xs font-semibold text-[var(--text-inverse)]"
          >
            Create course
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
                      durationMinutes: Number(classDuration) || 60,
                      platform: classPlatform,
                      meetingUrl: meetingUrl || null,
                      passcode: passcode || null,
                      recordingUrl: classRecordingUrl.trim() || null,
                      resourcesUrl: classResourcesUrl.trim() || null,
                      isPublished: classPublished,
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
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="academy-class-platform" className="text-xs text-[var(--text-secondary)]">
                  Platform
                </label>
                <select
                  id="academy-class-platform"
                  value={classPlatform}
                  onChange={(e) => setClassPlatform(e.target.value as ClassItem["platform"])}
                  className={INPUT_CLASS}
                >
                  <option value="GOOGLE_MEET">Google Meet</option>
                  <option value="ZOOM">Zoom</option>
                  <option value="YOUTUBE_UNLISTED">YouTube (unlisted)</option>
                  <option value="CUSTOM">Custom</option>
                </select>
              </div>
              <div>
                <label htmlFor="academy-class-duration" className="text-xs text-[var(--text-secondary)]">
                  Duration (minutes)
                </label>
                <input
                  id="academy-class-duration"
                  type="number"
                  min={5}
                  max={600}
                  value={classDuration}
                  onChange={(e) => setClassDuration(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div>
              <label htmlFor="academy-class-recording" className="text-xs text-[var(--text-secondary)]">
                Recording URL (optional)
              </label>
              <input
                id="academy-class-recording"
                type="url"
                value={classRecordingUrl}
                onChange={(e) => setClassRecordingUrl(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="academy-class-resources" className="text-xs text-[var(--text-secondary)]">
                Resources URL (optional)
              </label>
              <input
                id="academy-class-resources"
                type="url"
                value={classResourcesUrl}
                onChange={(e) => setClassResourcesUrl(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={classPublished}
                onChange={(e) => setClassPublished(e.target.checked)}
              />
              Visible to enrolled students
            </label>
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
                      onClick={() => {
                        setEditingClassId(cls.id);
                        setClassEditDraft({ ...cls });
                      }}
                      className="rounded border border-[var(--border-medium)] px-2 py-0.5 text-[11px]"
                    >
                      Edit
                    </button>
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

          {editingClassId && classEditDraft ? (
            <form
              className="mt-5 space-y-3 rounded-xl border border-[var(--border-tech)] bg-[var(--accent-tech-bg)]/20 p-4"
              onSubmit={(e) => {
                e.preventDefault();
                runAction(
                  () =>
                    fetch(`/api/admin/academy/classes/${editingClassId}`, {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(classToPayload(classEditDraft)),
                    }),
                  `Updated session "${classEditDraft.title}".`,
                );
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold">Edit class session</p>
                <button
                  type="button"
                  className="text-[11px] text-[var(--text-muted)]"
                  onClick={() => {
                    setEditingClassId(null);
                    setClassEditDraft(null);
                  }}
                >
                  Cancel
                </button>
              </div>
              <input
                required
                value={classEditDraft.title}
                onChange={(e) =>
                  setClassEditDraft((p) => (p ? { ...p, title: e.target.value } : p))
                }
                className={INPUT_CLASS}
                placeholder="Session title"
              />
              <input
                type="datetime-local"
                required
                value={toDatetimeLocalValue(classEditDraft.startsAt)}
                onChange={(e) =>
                  setClassEditDraft((p) =>
                    p ? { ...p, startsAt: new Date(e.target.value).toISOString() } : p,
                  )
                }
                className={INPUT_CLASS}
              />
              <input
                type="url"
                value={classEditDraft.meetingUrl ?? ""}
                onChange={(e) =>
                  setClassEditDraft((p) =>
                    p ? { ...p, meetingUrl: e.target.value || null } : p,
                  )
                }
                className={INPUT_CLASS}
                placeholder="Meeting URL"
              />
              <input
                type="url"
                value={classEditDraft.recordingUrl ?? ""}
                onChange={(e) =>
                  setClassEditDraft((p) =>
                    p ? { ...p, recordingUrl: e.target.value || null } : p,
                  )
                }
                className={INPUT_CLASS}
                placeholder="Recording URL"
              />
              <input
                type="url"
                value={classEditDraft.resourcesUrl ?? ""}
                onChange={(e) =>
                  setClassEditDraft((p) =>
                    p ? { ...p, resourcesUrl: e.target.value || null } : p,
                  )
                }
                className={INPUT_CLASS}
                placeholder="Resources URL"
              />
              <select
                value={classEditDraft.status}
                onChange={(e) =>
                  setClassEditDraft((p) =>
                    p ? { ...p, status: e.target.value as ClassItem["status"] } : p,
                  )
                }
                className={INPUT_CLASS}
              >
                <option value="SCHEDULED">SCHEDULED</option>
                <option value="LIVE">LIVE</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
              <button
                type="submit"
                className="w-full rounded-lg bg-[var(--accent-creative)] py-2 text-xs font-semibold text-[var(--text-inverse)]"
              >
                Save session
              </button>
            </form>
          ) : null}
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
