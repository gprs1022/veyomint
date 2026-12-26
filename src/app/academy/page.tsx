import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarClock, MessageCircle, Send, Video } from "lucide-react";
import { getPublishedCourses } from "@/modules/academy/academy.repo";
import { formatMinorCurrency } from "@/modules/cms/cms.types";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildOrganizationGraphJsonLd } from "@/lib/seo/schema";
import { VEYOMINT_CONTACT_EMAIL } from "@/lib/contact-email";
import { PageHeader } from "@/components/layout/PageHeader";
import { CardArrow } from "@/components/home/SectionHeading";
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
    <main className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <JsonLd
        data={buildOrganizationGraphJsonLd({
          email: VEYOMINT_CONTACT_EMAIL,
          telephone: "+91 74711 78742",
          locality: "Noida, Uttar Pradesh",
        })}
      />
      <PageHeader
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Academy" }]}
        label="Veyomint Academy"
        title={
          <>
            Learn animation
            <span className="block text-[var(--text-secondary)]">with real studio workflows.</span>
          </>
        }
        lead="Choose a course, complete checkout, and your Student Dashboard unlocks right away."
      >
        <ul className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-[var(--text-secondary)]">
          {[
            { icon: MessageCircle, label: "WhatsApp community" },
            { icon: Send, label: "Telegram community" },
            { icon: Video, label: "Live classes & replays" },
          ].map((item) => (
            <li key={item.label} className="inline-flex items-center gap-2">
              <item.icon className="h-4 w-4 text-[var(--accent-creative-ink)]" aria-hidden="true" />
              {item.label}
            </li>
          ))}
        </ul>
      </PageHeader>

      {courses.length === 0 ? (
        <p className="border-t border-[var(--border-subtle)] py-16 text-center text-[var(--text-secondary)]">
          Courses are being prepared. Check back soon.
        </p>
      ) : (
        <div className={`grid gap-6 md:grid-cols-2 ${courses.length >= 3 ? "lg:grid-cols-3" : ""}`}>
          {courses.map((course) => (
            <article
              key={course.id}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--border-medium)]"
            >
              <div className="relative aspect-video w-full overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                <Image
                  src={course.thumbnailUrl}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 100vw, 640px"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-[var(--font-jetbrains-mono)] text-[11px] tracking-wider text-[var(--text-muted)] uppercase">
                    {course.level}
                  </span>
                  <span className="font-[var(--font-jetbrains-mono)] text-base text-[var(--text-primary)]">
                    {formatMinorCurrency(course.priceMinor, course.currency)}
                  </span>
                </div>

                <h2 className="mt-4 text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                  <Link href={`/academy/courses/${course.slug}`} className="after:absolute after:inset-0">
                    {course.title}
                  </Link>
                </h2>
                <p className="mt-2 line-clamp-2 text-base leading-relaxed text-[var(--text-secondary)]">
                  {course.subtitle}
                </p>

                <div className="mt-auto flex items-end justify-between gap-4 pt-8">
                  <div className="space-y-1.5 text-sm text-[var(--text-muted)]">
                    <p className="flex items-center gap-2">
                      <CalendarClock className="h-4 w-4" aria-hidden="true" />
                      {course.durationLabel} · {course.scheduleSummary}
                    </p>
                    <p>Instructor: {course.instructorName}</p>
                  </div>
                  <CardArrow>
                    <ArrowUpRight className="h-4 w-4" />
                  </CardArrow>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
