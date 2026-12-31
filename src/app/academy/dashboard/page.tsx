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
} from "lucide-react";
import { CardArrow } from "@/components/home/SectionHeading";
import { RollingText } from "@/components/motion/RollingText";
import { requireUser } from "@/lib/auth/guards";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { getStudentPortalOverview } from "@/modules/academy/academy.repo";
import { getAcademyCourseCover } from "@/modules/academy/academy-course.marketing";
import { AdminStatCard } from "@/components/admin/AdminDashboardUi";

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

  const firstName = session.user.name?.split(" ")[0] ?? "there";
  const quickLinks = [
    { href: "/academy/billing", icon: CreditCard, label: "Fees & receipts", badge: pendingInvoices },
    { href: "/academy/profile", icon: UserCog, label: "Profile & security", badge: 0 },
    { href: "/store/account", icon: Download, label: "Store downloads", badge: 0 },
  ];
  const stats = [
    { label: "Enrolled courses", value: String(enrollments.length), icon: "book" as const, tone: "creative" as const },
    { label: "Pending invoices", value: String(pendingInvoices), icon: "rupee" as const, tone: "tech" as const },
    { label: "Announcements", value: String(announcements.length), icon: "bell" as const, tone: "neutral" as const },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 pt-10 pb-24 sm:px-6 lg:px-8">
      {/* Greeting */}
      <header className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-1.5 text-sm text-[var(--text-secondary)]">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--accent-creative)]" />
            {primaryAcademy?.name ?? "Veyomint Academy"}
          </p>
          <h1 className="mt-6 text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl">
            Welcome back, {firstName}.
          </h1>
          <p className="mt-3 text-base text-[var(--text-secondary)]">
            Signed in as {session.user.email}
          </p>
        </div>
        <Link
          href="/academy"
          className="group inline-flex h-12 items-center gap-2 self-start rounded-xl bg-[var(--accent-creative)] px-5 text-base font-semibold text-[var(--text-inverse)] lg:self-auto"
        >
          <RollingText>Browse courses</RollingText>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </header>

      {/* Overview */}
      <div className="mt-12 grid gap-4 lg:grid-cols-12">
        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
          {stats.map((s) => (
            <AdminStatCard key={s.label} label={s.label} value={s.value} icon={s.icon} tone={s.tone} />
          ))}
        </div>
        <nav aria-label="Account shortcuts" className="grid gap-2 lg:col-span-5">
          {quickLinks.map((q) => (
            <Link
              key={q.href}
              href={q.href}
              className="group flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 transition-colors hover:border-[var(--border-medium)]"
            >
              <q.icon className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[var(--accent-creative-ink)]" aria-hidden="true" />
              <span className="flex-1 text-sm font-medium text-[var(--text-primary)]">{q.label}</span>
              {q.badge > 0 && (
                <span className="rounded-full bg-[var(--accent-creative-bg)] px-2 py-0.5 font-[var(--font-jetbrains-mono)] text-xs text-[var(--accent-creative-ink)]">
                  {q.badge} due
                </span>
              )}
              <ArrowRight className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </div>

      {/* Courses */}
      <section aria-labelledby="my-courses" className="mt-20">
        <p className="font-[var(--font-jetbrains-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
          My learning
        </p>
        <h2 id="my-courses" className="mt-4 text-3xl leading-[1.1] tracking-[-0.025em] text-[var(--text-primary)] sm:text-4xl">
          Your courses &amp; batches.
        </h2>
        <p className="mt-3 max-w-2xl text-base text-[var(--text-secondary)]">
          Open a course for its batch WhatsApp and Telegram groups, live classes and lessons.
        </p>

        {enrollments.length === 0 ? (
          <div className="mt-10 flex flex-col items-start gap-6 rounded-2xl border border-dashed border-[var(--border-medium)] p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div className="flex items-start gap-4">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-creative-bg)] text-[var(--accent-creative-ink)]">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-xl font-medium text-[var(--text-primary)]">No enrollments yet</h3>
                <p className="mt-1 text-base text-[var(--text-secondary)]">
                  Enroll in a course to unlock your batch, communities and live classes.
                </p>
              </div>
            </div>
            <Link
              href="/academy"
              className="group inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border-medium)] px-5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--text-primary)]"
            >
              Explore courses
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {enrollments.map(({ id, academy, batch, course }) => {
              const lessonCount = course.modules.reduce((acc, m) => acc + m._count.lessons, 0);
              const coverSrc = getAcademyCourseCover(course.slug, course.thumbnailUrl);
              return (
                <article
                  key={id}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--border-medium)]"
                >
                  {coverSrc && (
                    <div className="relative aspect-[2/1] overflow-hidden border-b border-[var(--border-subtle)]">
                      <OptimizedImage
                        src={coverSrc}
                        alt=""
                        imageType="course-thumbnail"
                        fill
                        sizes="(max-width: 768px) 100vw, 640px"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-6 sm:p-8">
                    <p className="font-[var(--font-jetbrains-mono)] text-[11px] tracking-wider text-[var(--text-muted)] uppercase">
                      {academy.name} · {batch?.name ?? "Founding cohort"}
                    </p>
                    <h3 className="mt-3 text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                      <Link href={`/academy/dashboard/${course.slug}`} className="after:absolute after:inset-0">
                        {course.title}
                      </Link>
                    </h3>
                    <p className="mt-2 text-base text-[var(--text-secondary)]">{course.subtitle}</p>
                    <div className="mt-auto flex items-end justify-between gap-4 pt-8">
                      <p className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
                        <CalendarClock className="h-4 w-4" aria-hidden="true" />
                        {batch?.scheduleSummary ?? course.scheduleSummary} · {lessonCount} lessons
                      </p>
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

      {/* Announcements */}
      {announcements.length > 0 && (
        <section aria-labelledby="announcements" className="mt-20">
          <h2 id="announcements" className="flex items-center gap-3 text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
            <Bell className="h-5 w-5 text-[var(--text-muted)]" aria-hidden="true" />
            Announcements
          </h2>
          <ul className="mt-6 border-t border-[var(--border-subtle)]">
            {announcements.map((a) => (
              <li key={a.id} className="grid gap-2 border-b border-[var(--border-subtle)] py-6 sm:grid-cols-[1fr_auto] sm:gap-8">
                <div>
                  <p className="flex items-center gap-2 text-lg font-medium text-[var(--text-primary)]">
                    {a.isPinned && (
                      <span aria-label="Pinned" className="h-1.5 w-1.5 rounded-full bg-[var(--accent-creative)]" />
                    )}
                    {a.title}
                  </p>
                  <p className="mt-1.5 max-w-3xl text-base leading-relaxed text-[var(--text-secondary)]">{a.body}</p>
                </div>
                <p className="font-[var(--font-jetbrains-mono)] text-xs text-[var(--text-muted)] uppercase sm:text-right">
                  {a.academy?.name ?? "Veyomint"}
                  {a.publishedAt && (
                    <span className="block normal-case">
                      {new Date(a.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
