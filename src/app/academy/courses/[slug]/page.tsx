import type { Metadata } from "next";
import { OptimizedImage } from "@/components/shared/OptimizedImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, Send, Video } from "lucide-react";
import { EnrollmentStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getCurrentSession } from "@/lib/auth/session";
import { toSafeExternalUrl } from "@/lib/url";
import { getPublishedCourseBySlug } from "@/modules/academy/academy.repo";
import {
  getAcademyCourseCover,
  getAcademyCourseMarketing,
  resolveAcademyCourseThumbnail,
} from "@/modules/academy/academy-course.marketing";
import {
  isAnimationLeadInstructor,
  resolveCourseInstructorName,
} from "@/modules/academy/academy.instructor";
import { resolveCourseListPriceMinor } from "@/modules/academy/academy-pricing";
import { AcademyCourseInstructorCard } from "@/components/academy/AcademyCourseInstructorCard";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildCourseJsonLd } from "@/lib/seo/schema";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { MarkdownContent } from "@/components/cms/MarkdownContent";
import { AcademyEnrollmentAside } from "@/components/academy/AcademyEnrollmentAside";
import { AcademyCourseCurriculum } from "@/components/academy/AcademyCourseCurriculum";
import { AcademyCourseTools } from "@/components/academy/AcademyCourseTools";
import { AcademyFaqList } from "@/components/academy/AcademyFaqList";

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
    ogImageUrl: resolveAcademyCourseThumbnail(course.slug, course.thumbnailUrl, course.ogImageUrl),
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

  const marketing = getAcademyCourseMarketing(course.slug);
  const coverSrc = getAcademyCourseCover(course.slug, course.thumbnailUrl);
  const instructorDisplay = resolveCourseInstructorName(course.category, course.instructorName);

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
          instructorName: instructorDisplay,
          imageUrl: coverSrc,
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

      <div className="mt-4 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <header id="outcomes">
            <p className="font-[var(--font-jetbrains-mono)] text-[10px] tracking-wider text-[var(--accent-creative-ink)] uppercase">
              {marketing?.trackLabel ?? course.category}
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
              {course.title}
            </h1>
            <p className="mt-3 text-lg text-[var(--text-secondary)]">
              {marketing?.outcome ?? course.subtitle}
            </p>
            <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <div>
                <dt className="text-[var(--text-muted)]">Level</dt>
                <dd className="font-medium text-[var(--text-primary)]">{course.level}</dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">Duration</dt>
                <dd className="font-medium text-[var(--text-primary)]">{course.durationLabel}</dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">Format</dt>
                <dd className="font-medium text-[var(--text-primary)]">Live + recorded</dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">Schedule</dt>
                <dd className="font-medium text-[var(--text-primary)]">{course.scheduleSummary}</dd>
              </div>
            </dl>
          </header>

          <div className="relative mt-8 aspect-video w-full overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
            <OptimizedImage src={coverSrc} alt="" imageType="course-thumbnail" fill priority sizes="(max-width: 1024px) 100vw, 760px" className="object-cover" />
          </div>

          {marketing ? (
            <section className="mt-12">
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">What you&apos;ll build</h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                {marketing.build.illustrative ? "Illustrative example — your deliverable follows the course brief." : null}
              </p>
              <p className="mt-3 text-base font-medium text-[var(--text-primary)]">{marketing.build.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{marketing.build.description}</p>
            </section>
          ) : null}

          <section className="mt-12">
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">Who it&apos;s for</h2>
            {marketing ? (
              <>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-[var(--text-secondary)]">
                  {marketing.audience.forYou.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <h3 className="mt-6 text-sm font-semibold text-[var(--text-primary)]">Prerequisites</h3>
                <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-[var(--text-secondary)]">
                  {marketing.audience.prerequisites.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <h3 className="mt-6 text-sm font-semibold text-[var(--text-primary)]">Required software</h3>
                <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-[var(--text-secondary)]">
                  {marketing.audience.software.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="mt-3 text-sm text-[var(--text-secondary)]">{course.subtitle}</p>
            )}
          </section>

          <section id="curriculum" className="mt-12 scroll-mt-24">
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">Curriculum</h2>
            <AcademyCourseCurriculum modules={course.modules} />
          </section>

          {marketing && marketing.toolIds.length > 0 ? (
            <section className="mt-12">
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                Tools used in this course
              </h2>
              <AcademyCourseTools toolIds={marketing.toolIds} />
            </section>
          ) : null}

          <section className="mt-12">
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              Instructor &amp; class experience
            </h2>
            {course.category === "animation" && isAnimationLeadInstructor(course.instructorName) ? (
              <AcademyCourseInstructorCard note={marketing?.instructorNote} />
            ) : (
              <p className="mt-3 text-sm text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">{instructorDisplay}</strong>
                {marketing ? ` — ${marketing.instructorNote}` : null}
              </p>
            )}
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <ExperienceCard
                icon={Video}
                title="Live classes"
                body={`${course.scheduleSummary} with recorded replays in your dashboard.`}
                href={isEnrolled ? `/academy/dashboard/${course.slug}` : undefined}
              />
              <ExperienceCard
                icon={MessageCircle}
                title="WhatsApp community"
                body="Batch updates and peer feedback after enrolment."
                externalHref={safeWhatsappUrl}
                href={isEnrolled && !safeWhatsappUrl ? `/academy/dashboard/${course.slug}` : undefined}
              />
              <ExperienceCard
                icon={Send}
                title="Telegram community"
                body="Announcements and shared resources after enrolment."
                externalHref={safeTelegramUrl}
                href={isEnrolled && !safeTelegramUrl ? `/academy/dashboard/${course.slug}` : undefined}
              />
            </div>
          </section>

          <section className="mt-10">
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">About this course</h2>
            <div className="mt-3">
              <MarkdownContent markdown={course.descriptionMd} />
            </div>
          </section>

          {marketing && marketing.faqs.length > 0 ? (
            <section className="mt-12">
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">Course FAQ</h2>
              <div className="mt-4">
                <AcademyFaqList items={marketing.faqs} />
              </div>
            </section>
          ) : null}
        </div>

        <aside className="lg:col-span-4">
          <AcademyEnrollmentAside
            slug={course.slug}
            priceMinor={course.priceMinor}
            compareAtMinor={resolveCourseListPriceMinor(course.slug, course.compareAtMinor)}
            currency={course.currency}
            durationLabel={course.durationLabel}
            scheduleSummary={course.scheduleSummary}
            instructorName={instructorDisplay}
            seatsRemaining={seatsRemaining}
            isEnrolled={isEnrolled}
            enrollmentUnavailable={enrollmentUnavailable}
          />
        </aside>
      </div>
    </main>
  );
}

function ExperienceCard({
  icon: Icon,
  title,
  body,
  href,
  externalHref,
}: {
  icon: typeof Video;
  title: string;
  body: string;
  href?: string;
  externalHref?: string | null;
}) {
  const inner = (
    <>
      <Icon className="h-5 w-5 text-[var(--accent-creative-ink)]" aria-hidden="true" />
      <h3 className="mt-2 text-sm font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">{body}</p>
    </>
  );
  const className =
    "rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition hover:border-[var(--border-medium)]";
  if (externalHref) {
    return (
      <a href={externalHref} target="_blank" rel="noopener noreferrer" className={`group ${className}`}>
        {inner}
        <span className="mt-2 inline-block text-xs font-semibold text-[var(--accent-creative-ink)] group-hover:underline">
          Open →
        </span>
      </a>
    );
  }
  if (href) {
    return (
      <Link href={href} className={`group ${className}`}>
        {inner}
        <span className="mt-2 inline-block text-xs font-semibold text-[var(--accent-creative-ink)] group-hover:underline">
          Open workspace →
        </span>
      </Link>
    );
  }
  return <div className={className}>{inner}</div>;
}