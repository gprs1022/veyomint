import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, LockOpen, MessageCircle, Send, Video } from "lucide-react";
import { EnrollmentStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getCurrentSession } from "@/lib/auth/session";
import { toSafeExternalUrl } from "@/lib/url";
import { getPublishedCourseBySlug } from "@/modules/academy/academy.repo";
import { formatMinorCurrency } from "@/modules/cms/cms.types";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildCourseJsonLd } from "@/lib/seo/schema";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { MarkdownContent } from "@/components/cms/MarkdownContent";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = await getPublishedCourseBySlug(slug);
  if (!course) return { title: "Course Not Found" };
  return buildPageMetadata({
    title: course.seoTitle ?? course.title,
    description: course.metaDescription ?? course.subtitle,
    path: `/academy/courses/${course.slug}`,
    canonicalUrl: course.canonicalUrl,
    ogImageUrl: course.ogImageUrl ?? course.thumbnailUrl,
    noIndex: course.noIndex,
  });
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = await getPublishedCourseBySlug(slug);
  if (!course) notFound();

  let isEnrolled = false;
  let seatsRemaining: number | null = null;
  let safeWhatsappUrl: string | null = null;
  let safeTelegramUrl: string | null = null;

  if (process.env.DATABASE_URL) {
    const session = await getCurrentSession();
    if (session) {
      const enrollment = await prisma.enrollment.findUnique({
        where: {
          userId_courseId: { userId: session.user.id, courseId: course.id },
        },
        select: {
          status: true,
          batch: {
            select: {
              whatsappInviteUrl: true,
              telegramInviteUrl: true,
            },
          },
        },
      });
      isEnrolled = enrollment?.status === EnrollmentStatus.ACTIVE;

      // Security: Only resolve and expose private community links for ACTIVE enrolled students.
      if (isEnrolled) {
        const communityLink = await prisma.courseCommunityLink.findUnique({
          where: { courseId: course.id },
          select: {
            whatsappInviteUrl: true,
            telegramInviteUrl: true,
          },
        });
        safeWhatsappUrl = toSafeExternalUrl(
          enrollment?.batch?.whatsappInviteUrl ?? communityLink?.whatsappInviteUrl ?? null,
        );
        safeTelegramUrl = toSafeExternalUrl(
          enrollment?.batch?.telegramInviteUrl ?? communityLink?.telegramInviteUrl ?? null,
        );
      }
    }
    if (course.maxSeats !== null) {
      const activeCount = await prisma.enrollment.count({
        where: { courseId: course.id, status: EnrollmentStatus.ACTIVE },
      });
      seatsRemaining = Math.max(0, course.maxSeats - activeCount);
    }
  }

  const seatsFull = seatsRemaining !== null && seatsRemaining <= 0;
  const enrollmentUnavailable = !course.isEnrollmentOpen || seatsFull;

  return (
    <main className="mx-auto max-w-7xl px-4 pt-8 pb-24 sm:px-6 lg:px-8">
      <JsonLd
        data={buildCourseJsonLd({
          name: course.title,
          description: course.subtitle,
          path: `/academy/courses/${course.slug}`,
          priceMinor: course.priceMinor,
          currency: course.currency,
          instructorName: course.instructorName,
          imageUrl: course.thumbnailUrl,
        })}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Academy", href: "/academy" },
          { label: course.title },
        ]}
        className="mb-4"
      />
      <Link href="/academy" className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-creative-ink)] hover:underline">
        ← All Academy Courses
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-[var(--accent-creative-bg)] px-3 py-1 font-medium text-[var(--accent-creative-ink)]">
              {course.level}
            </span>
            <span className="text-[var(--text-muted)]">{course.durationLabel}</span>
          </div>

          <h1 className="mt-3 text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl">{course.title}</h1>
          <p className="mt-3 text-base text-[var(--text-secondary)]">{course.subtitle}</p>

          <div className="relative mt-6 aspect-video w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <Image
              src={course.thumbnailUrl}
              alt={course.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 760px"
              className="object-cover"
            />
          </div>

          <section className="mt-8 grid gap-4 sm:grid-cols-3">
            {isEnrolled && safeWhatsappUrl ? (
              <a
                href={safeWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-xl border border-[var(--border-creative)] bg-[var(--bg-surface)] p-4 transition hover:bg-[var(--bg-surface-hover)]"
              >
                <MessageCircle className="h-5 w-5 text-[var(--accent-creative-ink)]" aria-hidden="true" />
                <h2 className="mt-2 text-sm font-semibold">WhatsApp Community</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Direct peer feedback and batch updates.
                </p>
                <span className="mt-2 inline-block text-xs font-semibold text-[var(--accent-creative-ink)] group-hover:underline">
                  Open WhatsApp →
                </span>
              </a>
            ) : isEnrolled ? (
              <Link
                href={`/academy/dashboard/${course.slug}`}
                className="group rounded-xl border border-[var(--border-creative)] bg-[var(--bg-surface)] p-4 transition hover:bg-[var(--bg-surface-hover)]"
              >
                <MessageCircle className="h-5 w-5 text-[var(--accent-creative-ink)]" aria-hidden="true" />
                <h2 className="mt-2 text-sm font-semibold">WhatsApp Community</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Direct peer feedback and batch updates.
                </p>
                <span className="mt-2 inline-block text-xs font-semibold text-[var(--accent-creative-ink)] group-hover:underline">
                  Open in Workspace →
                </span>
              </Link>
            ) : (
              <div className="rounded-xl border border-[var(--border-creative)] bg-[var(--bg-surface)] p-4">
                <MessageCircle className="h-5 w-5 text-[var(--accent-creative-ink)]" aria-hidden="true" />
                <h2 className="mt-2 text-sm font-semibold">WhatsApp Community</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Direct peer feedback and batch updates unlocked on enrollment.
                </p>
              </div>
            )}

            {isEnrolled && safeTelegramUrl ? (
              <a
                href={safeTelegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-xl border border-[var(--border-tech)] bg-[var(--bg-surface)] p-4 transition hover:bg-[var(--bg-surface-hover)]"
              >
                <Send className="h-5 w-5 text-[var(--accent-tech-ink)]" aria-hidden="true" />
                <h2 className="mt-2 text-sm font-semibold">Telegram Community</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Course announcements, asset packs, and discussion.
                </p>
                <span className="mt-2 inline-block text-xs font-semibold text-[var(--accent-tech-ink)] group-hover:underline">
                  Open Telegram →
                </span>
              </a>
            ) : isEnrolled ? (
              <Link
                href={`/academy/dashboard/${course.slug}`}
                className="group rounded-xl border border-[var(--border-tech)] bg-[var(--bg-surface)] p-4 transition hover:bg-[var(--bg-surface-hover)]"
              >
                <Send className="h-5 w-5 text-[var(--accent-tech-ink)]" aria-hidden="true" />
                <h2 className="mt-2 text-sm font-semibold">Telegram Community</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Course announcements, asset packs, and discussion.
                </p>
                <span className="mt-2 inline-block text-xs font-semibold text-[var(--accent-tech-ink)] group-hover:underline">
                  Open in Workspace →
                </span>
              </Link>
            ) : (
              <div className="rounded-xl border border-[var(--border-tech)] bg-[var(--bg-surface)] p-4">
                <Send className="h-5 w-5 text-[var(--accent-tech-ink)]" aria-hidden="true" />
                <h2 className="mt-2 text-sm font-semibold">Telegram Community</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Course announcements, asset packs, and community discussion.
                </p>
              </div>
            )}

            {isEnrolled ? (
              <Link
                href={`/academy/dashboard/${course.slug}`}
                className="group rounded-xl border border-[var(--border-creative)] bg-[var(--bg-surface)] p-4 transition hover:bg-[var(--bg-surface-hover)]"
              >
                <Video className="h-5 w-5 text-[var(--accent-creative-ink)]" aria-hidden="true" />
                <h2 className="mt-2 text-sm font-semibold">Regular Classes</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {course.scheduleSummary} plus recorded replays.
                </p>
                <span className="mt-2 inline-block text-xs font-semibold text-[var(--accent-creative-ink)] group-hover:underline">
                  Open Live Classes →
                </span>
              </Link>
            ) : (
              <div className="rounded-xl border border-[var(--border-creative)] bg-[var(--bg-surface)] p-4">
                <Video className="h-5 w-5 text-[var(--accent-creative-ink)]" aria-hidden="true" />
                <h2 className="mt-2 text-sm font-semibold">Regular Classes</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {course.scheduleSummary} plus recorded replays.
                </p>
              </div>
            )}
          </section>

          <section className="mt-10">
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">Course Overview</h2>
            <div className="mt-3">
              <MarkdownContent markdown={course.descriptionMd} />
            </div>
          </section>

          <section className="mt-10">
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">Curriculum</h2>
            <div className="mt-4 space-y-4">
              {course.modules.map((mod) => (
                <div
                  key={mod.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                >
                  <h3 className="text-base font-bold text-[var(--text-primary)]">{mod.title}</h3>
                  <ul className="mt-3 space-y-2">
                    {mod.lessons.map((lesson) => (
                      <li
                        key={lesson.id}
                        className="flex items-center justify-between gap-3 text-sm text-[var(--text-secondary)]"
                      >
                        <span className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent-creative-ink)]" aria-hidden="true" />
                          {lesson.title}
                        </span>
                        <span className="shrink-0 text-xs text-[var(--text-muted)]">
                          {lesson.isFreePreview ? "Preview • " : ""}
                          {lesson.durationMinutes ? `${lesson.durationMinutes}m` : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-surface)] p-6">
            <div className="font-[var(--font-jetbrains-mono)] text-3xl font-bold">
              {formatMinorCurrency(course.priceMinor, course.currency)}
            </div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {course.durationLabel} • {course.scheduleSummary}
            </p>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              Instructor: <strong>{course.instructorName}</strong>
            </p>
            {seatsRemaining !== null && (
              <p className="mt-2 text-xs text-[var(--accent-tech-ink)]">
                {seatsRemaining > 0 ? `${seatsRemaining} seats remaining` : "Batch full"}
              </p>
            )}

            {isEnrolled ? (
              <Link
                href={`/academy/dashboard/${course.slug}`}
                className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
              >
                <LockOpen className="h-4 w-4" aria-hidden="true" />
                Open Course Workspace
              </Link>
            ) : enrollmentUnavailable ? (
              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  disabled
                  className="flex h-11 w-full cursor-not-allowed items-center justify-center rounded-lg border border-[var(--border-medium)] bg-white/5 px-4 text-sm font-semibold text-[var(--text-muted)]"
                >
                  Enrollment Closed
                </button>
                <Link
                  href="/contact"
                  className="block text-center text-xs text-[var(--accent-tech-ink)] underline"
                >
                  Ask about the next batch
                </Link>
              </div>
            ) : (
              <Link
                href={`/academy/checkout/${course.slug}`}
                className="mt-6 flex h-11 w-full items-center justify-center rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
              >
                Enroll &amp; Unlock Access
              </Link>
            )}

            <ul className="mt-6 space-y-2 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-secondary)]">
              <li>• Instant WhatsApp Community invite after payment</li>
              <li>• Instant Telegram Community invite after payment</li>
              <li>• Live regular classes + replay recordings</li>
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
}
