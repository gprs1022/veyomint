import Link from "next/link";
import { LockOpen } from "lucide-react";
import { AcademyCoursePrice } from "@/components/academy/AcademyCoursePrice";

type Props = {
  slug: string;
  priceMinor: number;
  compareAtMinor?: number | null;
  currency: string;
  durationLabel: string;
  scheduleSummary: string;
  instructorName: string;
  seatsRemaining: number | null;
  isEnrolled: boolean;
  enrollmentUnavailable: boolean;
};

export function AcademyEnrollmentAside({
  slug,
  priceMinor,
  compareAtMinor,
  currency,
  durationLabel,
  scheduleSummary,
  instructorName,
  seatsRemaining,
  isEnrolled,
  enrollmentUnavailable,
}: Props) {
  return (
    <div className="sticky top-24 rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-surface)] p-6" id="enrol">
      <p className="font-[var(--font-jetbrains-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
        Pricing &amp; enrolment
      </p>
      <div className="mt-3">
        <AcademyCoursePrice
          layout="aside"
          priceMinor={priceMinor}
          compareAtMinor={compareAtMinor}
          currency={currency}
        />
      </div>
      <p className="mt-1 text-xs text-[var(--text-muted)]">
        {durationLabel} • {scheduleSummary}
      </p>
      <p className="mt-2 text-xs text-[var(--text-secondary)]">
        Instructor: <strong>{instructorName}</strong>
      </p>
      {seatsRemaining !== null ? (
        <p className="mt-2 text-xs text-[var(--accent-tech-ink)]">
          {seatsRemaining > 0 ? `${seatsRemaining} seats remaining` : "Batch full"}
        </p>
      ) : null}

      {isEnrolled ? (
        <Link
          href={`/academy/dashboard/${slug}`}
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
            className="flex h-11 w-full cursor-not-allowed items-center justify-center rounded-lg border border-[var(--border-medium)] bg-[var(--bg-elevated)] px-4 text-sm font-semibold text-[var(--text-muted)]"
          >
            Enrollment Closed
          </button>
          <Link href="/contact" className="block text-center text-xs text-[var(--accent-creative-ink)] underline">
            Ask about the next batch
          </Link>
        </div>
      ) : (
        <Link
          href={`/academy/checkout/${slug}`}
          className="mt-6 flex h-11 w-full items-center justify-center rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
        >
          Enrol &amp; Unlock Access
        </Link>
      )}

      <ul className="mt-6 space-y-2 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-secondary)]">
        <li>· WhatsApp community invite after payment</li>
        <li>· Telegram community invite after payment</li>
        <li>· Live classes and replay recordings</li>
        <li>· Student Dashboard for class links and materials</li>
      </ul>
    </div>
  );
}