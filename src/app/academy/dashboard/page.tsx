import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, GraduationCap } from "lucide-react";
import { requireUser } from "@/lib/auth/guards";
import { getStudentEnrollments } from "@/modules/academy/academy.repo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Courses — Veyomint Academy",
};

export default async function AcademyDashboardPage() {
  let session;
  try {
    session = await requireUser();
  } catch {
    redirect("/login?callbackUrl=/academy/dashboard");
  }

  const enrollments = await getStudentEnrollments(session.user.id);

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
            Student Portal
          </p>
          <h1 className="mt-1.5 text-3xl font-bold">My Courses</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Welcome back, {session.user.name}. Open a course to join communities and live classes.
          </p>
        </div>
        <Link
          href="/academy"
          className="rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium hover:bg-[var(--bg-surface-hover)]"
        >
          Browse All Courses
        </Link>
      </div>

      {enrollments.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
          <GraduationCap className="mx-auto h-8 w-8 text-emerald-300" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold">No active course enrollments yet</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Browse Veyomint Academy animation courses to unlock WhatsApp, Telegram, and live classes.
          </p>
          <Link
            href="/academy"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-5 py-2.5 text-sm font-semibold text-[var(--text-inverse)]"
          >
            Explore Courses <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {enrollments.map(({ id, course }) => (
            <Link
              key={id}
              href={`/academy/dashboard/${course.slug}`}
              className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition hover:border-emerald-400/40 hover:bg-[var(--bg-surface-hover)]"
            >
              <span className="inline-block rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                Enrolled
              </span>
              <h2 className="mt-3 text-xl font-bold group-hover:text-emerald-200">
                {course.title}
              </h2>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{course.subtitle}</p>
              <p className="mt-4 text-xs text-[var(--text-muted)]">
                {course.durationLabel} • {course.scheduleSummary}
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-300">
                Open WhatsApp, Telegram &amp; Classes <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
