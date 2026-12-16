import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CalendarClock, MessageCircle, Send, Video } from "lucide-react";
import { getPublishedCourses } from "@/modules/academy/academy.repo";
import { formatMinorCurrency } from "@/modules/cms/cms.types";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildOrganizationGraphJsonLd } from "@/lib/seo/schema";
import { VEYOMINT_CONTACT_EMAIL } from "@/lib/contact-email";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = buildPageMetadata({
  title: "Veyomint Academy — 2D/3D Animation & Tech Courses",
  description:
    "Enroll in 2D and 3D animation courses with live regular classes, WhatsApp community, and Telegram community access through Veyomint Academy.",
  path: "/academy",
});

export default async function AcademyCatalogPage() {
  const courses = await getPublishedCourses();

  return (
    <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <JsonLd
        data={buildOrganizationGraphJsonLd({
          email: VEYOMINT_CONTACT_EMAIL,
          telephone: "+91 74711 78742",
          locality: "Noida, Uttar Pradesh",
        })}
      />
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Academy" }]} className="mb-5" />
      <div className="max-w-3xl">
        <span className="inline-flex rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          Veyomint Academy
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
          Learn Animation With Real Studio Workflows
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          Choose a course, complete checkout, and immediately unlock your Student Dashboard with WhatsApp Community, Telegram Community, and regular live + recorded classes.
        </p>

        <div className="mt-6 flex flex-wrap gap-3 text-xs text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5">
            <MessageCircle className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
            WhatsApp Community
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5">
            <Send className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            Telegram Community
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5">
            <Video className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
            Regular Live Classes &amp; Replays
          </span>
        </div>
      </div>

      {courses.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
          <p className="text-base font-medium">Courses are being prepared.</p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Published courses from PostgreSQL will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Link
              key={course.id}
              href={`/academy/courses/${course.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition hover:border-emerald-400/40 hover:bg-[var(--bg-surface-hover)]"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[var(--bg-elevated)]">
                <Image
                  src={course.thumbnailUrl}
                  alt={course.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition duration-300 group-hover:scale-[1.02]"
                />
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 font-medium text-emerald-300">
                    {course.level}
                  </span>
                  <span className="font-[var(--font-jetbrains-mono)] text-base font-bold text-[var(--text-primary)]">
                    {formatMinorCurrency(course.priceMinor, course.currency)}
                  </span>
                </div>

                <h2 className="mt-3 text-lg font-bold group-hover:text-emerald-200">
                  {course.title}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-sm text-[var(--text-secondary)]">
                  {course.subtitle}
                </p>

                <div className="mt-auto space-y-1.5 pt-5 text-xs text-[var(--text-muted)]">
                  <p className="flex items-center gap-1.5">
                    <CalendarClock className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                    {course.durationLabel} • {course.scheduleSummary}
                  </p>
                  <p>Instructor: {course.instructorName}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
