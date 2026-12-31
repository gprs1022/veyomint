import { OptimizedImage } from "@/components/shared/OptimizedImage";
import Link from "next/link";
import { TechnologyRoboticBackdrop } from "@/components/services/TechnologyRoboticBackdrop";
import { TechnologyPageSection } from "@/components/services/TechnologyPageSection";
import { getAcademyCourseCover, getAcademyCourseMarketing } from "@/modules/academy/academy-course.marketing";
import { resolveCourseInstructorName } from "@/modules/academy/academy.instructor";
import { ACADEMY_VISUALS } from "@/modules/academy/academy.visuals";
import { AcademyCoursePrice } from "@/components/academy/AcademyCoursePrice";
import { resolveCourseListPriceMinor } from "@/modules/academy/academy-pricing";

type CatalogCourse = {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  level: string;
  thumbnailUrl: string;
  priceMinor: number;
  compareAtMinor?: number | null;
  currency: string;
  durationLabel: string;
  scheduleSummary: string;
  instructorName: string;
};

export function AcademyFeaturedCourses({ courses }: { courses: CatalogCourse[] }) {
  return (
    <TechnologyRoboticBackdrop
      imageSrc={ACADEMY_VISUALS.heroMentoredLearning}
      imagePosition="80% 40%"
      intensity="subtle"
      className="tech-viewport-bleed scroll-mt-24 border-y border-[var(--border-subtle)] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <TechnologyPageSection
          id="courses"
          label="Courses"
          title="Featured courses"
          subtitle="Animation cohorts led by Sandeep Singh — live classes, replays, and creator communities."
          className="border-t-0 py-0"
        >
          {courses.length === 0 ? (
            <p className="mt-10 text-center text-[var(--text-secondary)]">Courses are being prepared. Check back soon.</p>
          ) : (
            <ul className="mt-10 grid auto-rows-fr gap-8 lg:grid-cols-2">
              {courses.map((course) => {
                const marketing = getAcademyCourseMarketing(course.slug);
                const cover = getAcademyCourseCover(course.slug, course.thumbnailUrl);
                const instructor = resolveCourseInstructorName(course.category, course.instructorName);
                return (
                  <li key={course.slug} className="min-h-0">
                    <article className="flex h-full flex-col overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-surface)_92%,transparent)] backdrop-blur-sm">
                      <div className="relative aspect-[16/10] w-full shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                        <OptimizedImage src={cover} alt="" imageType="course-thumbnail" fill sizes="(max-width: 1024px) 100vw, 560px" className="object-cover" />
                      </div>
                      <div className="flex flex-1 flex-col p-6 sm:p-8">
                        <p className="font-[var(--font-jetbrains-mono)] text-[10px] tracking-wider text-[var(--accent-creative-ink)] uppercase">
                          {marketing?.trackLabel ?? course.level}
                        </p>
                        <h3 className="mt-3 text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-2xl">
                          {course.title}
                        </h3>
                        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
                          {marketing?.outcome ?? course.subtitle}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{course.subtitle}</p>
                        <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                          <div>
                            <dt className="text-[var(--text-muted)]">Instructor</dt>
                            <dd className="font-medium text-[var(--text-primary)]">{instructor}</dd>
                          </div>
                          <div>
                            <dt className="text-[var(--text-muted)]">Format</dt>
                            <dd className="font-medium text-[var(--text-primary)]">{course.durationLabel}</dd>
                          </div>
                          <div className="sm:col-span-2">
                            <dt className="text-[var(--text-muted)]">Class schedule</dt>
                            <dd className="font-medium text-[var(--text-primary)]">{course.scheduleSummary}</dd>
                          </div>
                        </dl>
                        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 border-t border-[var(--border-subtle)] pt-6">
                          <AcademyCoursePrice
                            layout="footer"
                            priceMinor={course.priceMinor}
                            compareAtMinor={resolveCourseListPriceMinor(course.slug, course.compareAtMinor)}
                            currency={course.currency}
                          />
                          <Link
                            href={`/academy/courses/${course.slug}`}
                            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--accent-creative)] px-5 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
                          >
                            View Course
                          </Link>
                        </div>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          )}
        </TechnologyPageSection>
      </div>
    </TechnologyRoboticBackdrop>
  );
}