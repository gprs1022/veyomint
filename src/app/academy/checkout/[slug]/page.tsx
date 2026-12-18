import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { EnrollmentStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getCurrentSession } from "@/lib/auth/session";
import { getPublishedCourseBySlug } from "@/modules/academy/academy.repo";
import { getRazorpayKeyMode, isRazorpayConfigured } from "@/modules/billing/payment-provider";
import { formatMinorCurrency } from "@/modules/cms/cms.types";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { LoginForm, RegisterForm } from "@/components/auth/AuthForms";
import { CheckoutClient } from "@/components/academy/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Course Checkout — Veyomint Academy",
  robots: NOINDEX_ROBOTS,
};

export default async function CourseCheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ auth?: string }>;
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const course = await getPublishedCourseBySlug(slug);
  if (!course) notFound();

  const session = process.env.DATABASE_URL ? await getCurrentSession() : null;

  let seatsFull = false;
  if (session && process.env.DATABASE_URL) {
    const existing = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: { userId: session.user.id, courseId: course.id },
      },
      select: { status: true },
    });
    if (existing?.status === EnrollmentStatus.ACTIVE) {
      redirect(`/academy/dashboard/${course.slug}`);
    }
  }
  if (process.env.DATABASE_URL && course.maxSeats !== null) {
    const activeCount = await prisma.enrollment.count({
      where: { courseId: course.id, status: EnrollmentStatus.ACTIVE },
    });
    seatsFull = activeCount >= course.maxSeats;
  }

  const callbackUrl = `/academy/checkout/${course.slug}`;
  const authMode = query.auth === "login" ? "login" : "register";

  return (
    <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <Link
        href={`/academy/courses/${course.slug}`}
        className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-creative-ink)] hover:underline"
      >
        ← Back to Course
      </Link>

      <h1 className="mt-4 text-3xl font-bold">Checkout: {course.title}</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        Complete payment to unlock your WhatsApp Community, Telegram Community, and regular live classes.
      </p>

      <div className="mt-8 rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-surface)] p-6 sm:p-8">
        {!session ? (
          <div>
            <div className="mb-6 flex gap-2 border-b border-[var(--border-subtle)] pb-4 text-sm">
              <Link
                href={`/academy/checkout/${course.slug}?auth=register`}
                className={`rounded-lg px-4 py-2 font-medium ${
                  authMode === "register"
                    ? "bg-[var(--accent-creative-bg)] text-[var(--accent-creative-ink)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                1. Create Student Account
              </Link>
              <Link
                href={`/academy/checkout/${course.slug}?auth=login`}
                className={`rounded-lg px-4 py-2 font-medium ${
                  authMode === "login"
                    ? "bg-[var(--accent-tech-bg)] text-[var(--accent-tech-ink)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                Already have an account? Sign In
              </Link>
            </div>
            {authMode === "login" ? (
              <LoginForm callbackUrl={callbackUrl} />
            ) : (
              <RegisterForm callbackUrl={callbackUrl} />
            )}
          </div>
        ) : !course.isEnrollmentOpen || seatsFull ? (
          <p className="text-sm text-[var(--text-primary)]">
            {seatsFull
              ? "This batch is currently full. Please contact us about the next cohort."
              : "Enrollment is currently closed for this course."}
          </p>
        ) : (
          <CheckoutClient
            courseSlug={course.slug}
            courseTitle={course.title}
            formattedPrice={formatMinorCurrency(course.priceMinor, course.currency)}
            studentName={session.user.name}
            studentEmail={session.user.email}
            paymentMode={getRazorpayKeyMode()}
            gatewayConfigured={isRazorpayConfigured()}
          />
        )}
      </div>
    </main>
  );
}
