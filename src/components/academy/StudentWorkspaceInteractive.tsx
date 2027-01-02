"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Award, BookOpen, CheckCircle2, FileText, HelpCircle } from "lucide-react";
import { toSafeExternalUrl } from "@/lib/url";
import { PROFILE_FIELD_IDS } from "@/lib/profile/profile-field-ids";
import {
  attendanceSummaryText,
  computeCourseProgress,
} from "@/modules/academy/course-progress";
import { AcademyCourseProgress } from "@/components/academy/AcademyCourseProgress";

interface LessonItem {
  id: string;
  title: string;
  durationMinutes: number | null;
  videoUrl: string | null;
  attachmentUrl: string | null;
}

interface ModuleItem {
  id: string;
  title: string;
  lessons: LessonItem[];
}

interface AssignmentItem {
  id: string;
  title: string;
  description: string;
  maxScore: number;
  submissions: Array<{
    id: string;
    submissionUrl: string;
    score: number | null;
    feedback: string | null;
    status: string;
  }>;
}

interface AssessmentQuestion {
  prompt: string;
  options: string[];
  marks: number;
}

interface AssessmentItem {
  id: string;
  title: string;
  description: string | null;
  totalMarks: number;
  passMarks: number;
  questionsJson: unknown;
  attempts: Array<{ id: string; score: number; passed: boolean }>;
}

export function StudentWorkspaceInteractive({
  academyId,
  modules,
  initialCompletedIds,
  studyMaterials,
  assignments,
  assessments,
  attendanceCount,
  certificate,
}: {
  academyId: string;
  modules: ModuleItem[];
  initialCompletedIds: string[];
  studyMaterials: Array<{ id: string; title: string; kind: string; resourceUrl: string; description: string | null }>;
  assignments: AssignmentItem[];
  assessments: AssessmentItem[];
  attendanceCount: { present: number; total: number };
  certificate: { certificateCode: string; recipientName: string; courseTitle: string } | null;
}) {
  const router = useRouter();
  const [completedIds, setCompletedIds] = useState<string[]>(initialCompletedIds);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [assignmentUrls, setAssignmentUrls] = useState<Record<string, string>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, Record<number, number>>>({});
  const [ticketForm, setTicketForm] = useState({ subject: "", message: "" });
  const [busy, setBusy] = useState(false);

  const progress = computeCourseProgress(modules, completedIds);
  const attendanceLine = attendanceSummaryText({
    present: attendanceCount.present,
    totalRecords: attendanceCount.total,
  });

  async function toggleLesson(lessonId: string, nextCompleted: boolean) {
    setError(null);
    setCompletedIds((prev) =>
      nextCompleted ? Array.from(new Set([...prev, lessonId])) : prev.filter((id) => id !== lessonId),
    );
    const res = await fetch("/api/academy/student", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "TOGGLE_LESSON", data: { lessonId, completed: nextCompleted } }),
    });
    if (!res.ok) {
      setError("Unable to update lesson completion.");
      router.refresh();
    }
  }

  async function handleSubmitAssignment(assignmentId: string) {
    const submissionUrl = assignmentUrls[assignmentId] ?? "";
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/academy/student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SUBMIT_ASSIGNMENT",
          data: { assignmentId, submissionUrl },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Enter a valid HTTPS submission link.");
        return;
      }
      setFeedback("Assignment submitted for evaluation.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmitQuiz(assessmentId: string, questionCount: number) {
    const map = quizAnswers[assessmentId] ?? {};
    const answers = Array.from({ length: questionCount }, (_, idx) => map[idx] ?? 0);
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/academy/student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "SUBMIT_ASSESSMENT", data: { assessmentId, answers } }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to submit assessment.");
        return;
      }
      const attempt = json.data.attempt as { score: number; passed: boolean };
      setFeedback(`Quiz scored: ${attempt.score} marks (${attempt.passed ? "Passed" : "Try again"}).`);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleSupportSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/academy/student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CREATE_TICKET",
          data: { academyId, ...ticketForm },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to send support ticket.");
        return;
      }
      setFeedback("Support request sent to your Academy Administration team.");
      setTicketForm({ subject: "", message: "" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      {feedback && (
        <div role="status" className="rounded-xl border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] p-3 text-xs text-[var(--accent-creative-ink)]">
          {feedback}
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-[var(--text-primary)]">
          {error}
        </div>
      )}

      {/* Certificate + Attendance Strip */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs font-semibold uppercase text-[var(--text-muted)]">Learning progress</p>
          {progress.percent !== null ? (
            <p className="mt-1 text-2xl font-bold">{progress.percent}% complete</p>
          ) : (
            <p className="mt-1 text-sm text-[var(--text-secondary)]">No lessons in this course yet.</p>
          )}
          <AcademyCourseProgress
            completedCount={progress.completedCount}
            totalLessons={progress.totalLessons}
            percent={progress.percent}
          />
          <p className="mt-3 text-xs text-[var(--text-muted)]">Attendance: {attendanceLine}</p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-[var(--accent-creative-ink)]" aria-hidden="true" />
            <p className="text-xs font-semibold uppercase text-[var(--text-muted)]">Completion Certificate</p>
          </div>
          {certificate ? (
            <div className="mt-2">
              <p className="text-sm font-bold text-[var(--accent-creative-ink)]">Certificate Earned!</p>
              <a
                href={`/certificates/verify/${certificate.certificateCode}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex rounded-lg bg-[var(--accent-creative)] px-3 py-1.5 text-xs font-semibold text-[var(--text-inverse)]"
              >
                View &amp; Verify Certificate ({certificate.certificateCode})
              </a>
            </div>
          ) : (
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              Issued by your Academy Admin upon completing cohort modules &amp; assessments.
            </p>
          )}
        </div>
      </div>

      {/* Interactive Curriculum Checklist */}
      <section>
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <BookOpen className="h-5 w-5 text-[var(--accent-tech-ink)]" aria-hidden="true" />
          Course Curriculum &amp; Lessons
        </h2>
        <div className="mt-4 space-y-3">
          {modules.map((mod) => (
            <div key={mod.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <h3 className="text-sm font-bold">{mod.title}</h3>
              <ul className="mt-3 space-y-2 text-xs">
                {mod.lessons.map((lesson) => {
                  const checked = completedIds.includes(lesson.id);
                  const videoHref = toSafeExternalUrl(lesson.videoUrl);
                  return (
                    <li
                      key={lesson.id}
                      id={`lesson-${lesson.id}`}
                      className="flex flex-wrap items-center justify-between gap-2 scroll-mt-24 rounded-lg bg-[var(--bg-canvas)]/50 px-3 py-2"
                    >
                      <label className="flex cursor-pointer items-center gap-2.5 text-[var(--text-primary)]">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => void toggleLesson(lesson.id, e.target.checked)}
                        />
                        <span className={checked ? "line-through text-[var(--text-muted)]" : ""}>
                          {lesson.title}
                        </span>
                      </label>
                      <div className="flex items-center gap-2">
                        {videoHref && (
                          <a href={videoHref} target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--accent-tech-ink)] hover:underline">
                            Lesson Video
                          </a>
                        )}
                        {lesson.durationMinutes && (
                          <span className="text-[var(--text-muted)]">{lesson.durationMinutes}m</span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Study Materials */}
      {studyMaterials.length > 0 && (
        <section>
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <FileText className="h-5 w-5 text-[var(--accent-creative-ink)]" aria-hidden="true" />
            Study Materials &amp; Downloads
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {studyMaterials.map((mat) => {
              const safeHref = toSafeExternalUrl(mat.resourceUrl);
              return (
                <div key={mat.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
                  <span className="rounded bg-[var(--accent-tech-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-tech-ink)]">
                    {mat.kind}
                  </span>
                  <h3 className="mt-2 text-sm font-bold">{mat.title}</h3>
                  {mat.description && <p className="mt-1 text-[var(--text-secondary)]">{mat.description}</p>}
                  {safeHref && (
                    <a href={safeHref} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block font-semibold text-[var(--accent-creative-ink)] hover:underline">
                      Open Resource →
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Assignments */}
      {assignments.length > 0 && (
        <section>
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <CheckCircle2 className="h-5 w-5 text-[var(--accent-creative-ink)]" aria-hidden="true" />
            Assignments &amp; Submissions
          </h2>
          <div className="mt-3 space-y-3">
            {assignments.map((a) => {
              const latest = a.submissions[0];
              return (
                <div key={a.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold">{a.title}</h3>
                    <span className="text-[var(--text-muted)]">Max Score: {a.maxScore}</span>
                  </div>
                  <p className="mt-1 text-[var(--text-secondary)]">{a.description}</p>
                  {latest && (
                    <p className="mt-2 rounded bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[11px]">
                      Status: <strong>{latest.status}</strong>
                      {latest.score !== null ? ` • Score: ${latest.score}/${a.maxScore}` : ""}
                      {latest.feedback ? ` • Feedback: ${latest.feedback}` : ""}
                    </p>
                  )}
                  <div className="mt-3 flex gap-2">
                    <input
                      type="url"
                      placeholder="https://drive.google.com/... or GitHub URL"
                      value={assignmentUrls[a.id] ?? latest?.submissionUrl ?? ""}
                      onChange={(e) => setAssignmentUrls((p) => ({ ...p, [a.id]: e.target.value }))}
                      className="block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleSubmitAssignment(a.id)}
                      className="shrink-0 rounded-lg bg-[var(--accent-creative)] px-3.5 py-1.5 font-semibold text-[var(--text-inverse)]"
                    >
                      Submit
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Quizzes / Assessments */}
      {assessments.length > 0 && (
        <section>
          <h2 className="text-xl font-bold">Assessments &amp; Quizzes</h2>
          <div className="mt-3 space-y-4">
            {assessments.map((quiz) => {
              const questions = Array.isArray(quiz.questionsJson)
                ? (quiz.questionsJson as AssessmentQuestion[])
                : [];
              const lastAttempt = quiz.attempts[0];
              return (
                <div key={quiz.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold">{quiz.title}</h3>
                    <span className="text-[var(--text-muted)]">Pass: {quiz.passMarks}/{quiz.totalMarks}</span>
                  </div>
                  {lastAttempt && (
                    <p className="mt-2 font-semibold text-[var(--accent-creative-ink)]">
                      Last Score: {lastAttempt.score}/{quiz.totalMarks} ({lastAttempt.passed ? "Passed" : "Needs Review"})
                    </p>
                  )}
                  <div className="mt-3 space-y-3">
                    {questions.map((q, qIdx) => (
                      <div key={qIdx} className="rounded-lg bg-[var(--bg-canvas)]/50 p-3">
                        <p className="font-semibold">{qIdx + 1}. {q.prompt}</p>
                        <div className="mt-2 space-y-1">
                          {q.options.map((opt, optIdx) => (
                            <label key={optIdx} className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={`quiz-${quiz.id}-q-${qIdx}`}
                                checked={(quizAnswers[quiz.id]?.[qIdx] ?? -1) === optIdx}
                                onChange={() =>
                                  setQuizAnswers((p) => ({
                                    ...p,
                                    [quiz.id]: { ...(p[quiz.id] ?? {}), [qIdx]: optIdx },
                                  }))
                                }
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleSubmitQuiz(quiz.id, questions.length)}
                    className="mt-4 rounded-lg bg-[var(--accent-tech)] px-4 py-2 font-semibold text-[var(--bg-canvas)]"
                  >
                    Submit Assessment
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Academic Support Ticket */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-[var(--accent-tech-ink)]" aria-hidden="true" />
          <h2 className="text-base font-bold">Contact Academy Support</h2>
        </div>
        <form onSubmit={handleSupportSubmit} className="mt-3 space-y-2.5 text-xs">
          <div>
            <label htmlFor={PROFILE_FIELD_IDS.supportSubject} className="sr-only">
              Subject
            </label>
            <input
              id={PROFILE_FIELD_IDS.supportSubject}
              type="text"
              required
              placeholder="Subject (e.g. Doubt in Module 2 rig export)"
              value={ticketForm.subject}
              onChange={(e) => setTicketForm((p) => ({ ...p, subject: e.target.value }))}
              className="block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3 py-2"
            />
          </div>
          <div>
            <label htmlFor={PROFILE_FIELD_IDS.supportMessage} className="sr-only">
              Message
            </label>
            <textarea
              id={PROFILE_FIELD_IDS.supportMessage}
              rows={2}
              required
              placeholder="Describe how your Academy team can help..."
              value={ticketForm.message}
              onChange={(e) => setTicketForm((p) => ({ ...p, message: e.target.value }))}
              className="block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3 py-2"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-4 py-2 font-semibold hover:bg-[var(--bg-surface-hover)]"
          >
            Send Support Request
          </button>
        </form>
      </section>
    </div>
  );
}
