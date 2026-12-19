import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Bell, Building2, CreditCard, GraduationCap, UserCog } from "lucide-react";
import { requireUser } from "@/lib/auth/guards";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { getStudentPortalOverview } from "@/modules/academy/academy.repo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Courses — Veyomint Academy",
  robots: NOINDEX_ROBOTS,
};

export default async function AcademyDashboardPage() {
  let session;
  try {
    session = await requireUser();
  } catch {
    redirect("/login?callbackUrl=/academy/dashboard");
  }

  const { enrollments, announcements, pendingInvoices, primaryAcademy } =
    await getStudentPortalOverview(session.user.id, session.user.academyId);

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Assigned Academy Banner & Student Utility Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-creative-bg)] text-[var(--accent-creative-ink)]">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-creative-ink)]">
              Assigned Academy Workspace
            </p>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">
              {primaryAcademy?.name ?? "Veyomint Academy"}
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              Welcome back, {session.user.name} ({session.user.email})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/academy/billing"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-semibold hover:bg-[var(--bg-surface-hover)]"
          >
            <CreditCard className="h-3.5 w-3.5 text-[var(--accent-tech-ink)]" aria-hidden="true" />
            Fees &amp; Receipts
            {pendingInvoices > 0 && (
              <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-400">
                {pendingInvoices}
              </span>
            )}
          </Link>
          <Link
            href="/academy/profile"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-semibold hover:bg-[var(--bg-surface-hover)]"
          >
            <UserCog className="h-3.5 w-3.5" aria-hidden="true" />
            Profile &amp; Security
          </Link>
          <Link
            href="/store/account"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-tech)] bg-[var(--accent-tech-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-tech-ink)] hover:opacity-90"
          >
            My Store Downloads
          </Link>
          <Link
            href="/academy"
            className="rounded-lg bg-[var(--accent-creative)] px-3.5 py-2 text-xs font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
          >
            Browse Courses
          </Link>
        </div>
      </div>

      <div className="mt-8 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">My Enrolled Courses &amp; Batches</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Open any enrolled course to access your batch WhatsApp, Telegram, regular live classes, and lessons.
          </p>
        </div>
      </div>

      {enrollments.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
          <GraduationCap className="mx-auto h-8 w-8 text-[var(--accent-creative-ink)]" aria-hidden="true" />
          <h3 className="mt-3 text-lg font-bold">No active course enrollments yet</h3>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Browse Veyomint Academy courses to unlock your batch cohort, WhatsApp, Telegram, and live classes.
          </p>
          <Link
            href="/academy"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-5 py-2.5 text-sm font-semibold text-[var(--text-inverse)]"
          >
            Explore Courses <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {enrollments.map(({ id, academy, batch, course }) => {
            const lessonCount = course.modules.reduce((acc, m) => acc + m._count.lessons, 0);
            return (
              <Link
                key={id}
                href={`/academy/dashboard/${course.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition hover:border-[var(--border-creative)] hover:bg-[var(--bg-surface-hover)]"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-[var(--accent-creative-bg)] px-2.5 py-0.5 font-semibold text-[var(--accent-creative-ink)]">
                      {academy.name}
                    </span>
                    <span className="rounded-full border border-[var(--border-tech)] bg-[var(--accent-tech-bg)] px-2.5 py-0.5 font-semibold text-[var(--accent-tech-ink)]">
                      Batch: {batch?.name ?? "Founding Cohort"}
                    </span>
                  </div>
                  <h3 className="mt-3 text-xl font-bold group-hover:text-[var(--accent-creative-ink)]">
                    {course.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{course.subtitle}</p>
                  <p className="mt-4 text-xs text-[var(--text-muted)]">
                    {batch?.scheduleSummary ?? course.scheduleSummary} • {lessonCount} lessons
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-creative-ink)]">
                  Open WhatsApp, Telegram &amp; Classes <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      )}

      {/* Academy Announcements */}
      {announcements.length > 0 && (
        <section className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[var(--accent-tech-ink)]" aria-hidden="true" />
            <h2 className="text-lg font-bold">Announcements &amp; Updates</h2>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {announcements.map((a) => (
              <div
                key={a.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-4 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-[var(--text-primary)]">{a.title}</p>
                  <span className="text-[10px] text-[var(--text-muted)]">
                    {a.academy?.name ?? "Veyomint"}
                  </span>
                </div>
                <p className="mt-1.5 text-[var(--text-secondary)]">{a.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
