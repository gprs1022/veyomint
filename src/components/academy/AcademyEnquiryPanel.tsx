"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { InquiryWhatsAppEmailRow } from "@/components/contact/InquiryChannelLink";
import { useSubmitInquiry } from "@/components/cms/useSubmitInquiry";
import { VEYOMINT_CONTACT_EMAIL } from "@/lib/contact-email";

const INPUT_CLASS =
  "mt-1.5 block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)] focus:outline-none";

const ACADEMY_WHATSAPP = "https://wa.me/917471178742";

const DEFAULT_COURSE_OPTIONS = [
  { value: "2d-character-animation-fundamentals", label: "2D Character Animation" },
  { value: "3d-blender-creator-studio", label: "3D Blender Pipeline" },
  { value: "undecided", label: "Not sure yet" },
  { value: "general", label: "General Academy question" },
] as const;

type CourseOption = { value: string; label: string };

export function AcademyEnquiryPanel({ courseOptions }: { courseOptions?: CourseOption[] }) {
  const [step, setStep] = useState<1 | 2>(1);
  const options = courseOptions?.length ? courseOptions : DEFAULT_COURSE_OPTIONS;
  const [courseInterest, setCourseInterest] = useState(options[0]?.value ?? "undecided");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");

  const { submit, error, submitting, receiptId } = useSubmitInquiry({
    inquiryTypeForAnalytics: "academy",
    metadata: { studio: "academy", sourcePath: "/academy" },
  });

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!email.trim() && !phone.trim()) return;
    const ok = await submit({
      name,
      email,
      phone,
      inquiryType: "academy_enrollment",
      message,
      website,
      metadata: {
        studio: "academy",
        sourcePath: "/academy",
        serviceSlug: courseInterest !== "general" && courseInterest !== "undecided" ? courseInterest : undefined,
        buildType: courseInterest,
      },
    });
    if (ok) setStep(1);
  }

  if (receiptId) {
    return (
      <section id="academy-enquiry" className="scroll-mt-24 border-t border-[var(--border-subtle)] py-12 sm:py-16" aria-live="polite">
        <div
          role="status"
          className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-8 sm:px-10"
        >
          <CheckCircle2 className="h-8 w-8 text-[var(--accent-creative)]" aria-hidden="true" />
          <h2 className="mt-4 text-2xl font-semibold text-[var(--text-primary)]">Enquiry received</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Reference: {receiptId}. We reply within 24–48 business hours with batch and enrollment details.
          </p>
          <Link
            href="#courses"
            className="mt-6 inline-flex min-h-11 items-center text-sm font-semibold text-[var(--accent-creative-ink)] hover:underline"
          >
            Browse courses while you wait
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section
      id="academy-enquiry"
      className="scroll-mt-24 border-t border-[var(--border-subtle)] py-14 sm:py-20"
      aria-labelledby="academy-enquiry-heading"
    >
      <div className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] border-t-2 border-t-[var(--accent-creative)] bg-[var(--bg-surface)] px-6 py-8 sm:px-10 sm:py-10">
        <p className="font-[var(--font-jetbrains-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
          Academy enquiry
        </p>
        <h2 id="academy-enquiry-heading" className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl">
          Ask about a course or batch
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          Step {step} of 2 — pick a track, then tell us how to reach you. Ready to enroll? Open a course page and continue to checkout.
        </p>

        {step === 1 ? (
          <div className="mt-8 space-y-8">
            <fieldset>
              <legend className="text-sm font-semibold text-[var(--text-primary)]">Which course interests you?</legend>
              <ChipGroup options={options} value={courseInterest} onChange={setCourseInterest} />
            </fieldset>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-5 text-sm font-semibold text-[var(--text-inverse)]"
              >
                Continue
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <Link href="#courses" className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--accent-creative-ink)] hover:underline">
                View course outlines
              </Link>
            </div>
          </div>
        ) : (
          <form className="mt-8 space-y-5" onSubmit={onSubmit} noValidate>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              ← Back
            </button>
            <div>
              <label htmlFor="academy-name" className="text-sm font-medium text-[var(--text-primary)]">
                Name
              </label>
              <input
                id="academy-name"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={INPUT_CLASS}
                autoComplete="name"
              />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="academy-email" className="text-sm font-medium text-[var(--text-primary)]">
                  Email
                </label>
                <input
                  id="academy-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={INPUT_CLASS}
                  autoComplete="email"
                />
              </div>
              <div>
                <label htmlFor="academy-phone" className="text-sm font-medium text-[var(--text-primary)]">
                  WhatsApp / phone
                </label>
                <input
                  id="academy-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={INPUT_CLASS}
                  autoComplete="tel"
                />
              </div>
            </div>
            <div>
              <label htmlFor="academy-message" className="text-sm font-medium text-[var(--text-primary)]">
                Your question
              </label>
              <textarea
                id="academy-message"
                required
                minLength={10}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Batch timing, prerequisites, or enrollment help…"
                className={INPUT_CLASS}
              />
            </div>
            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />
            {error ? (
              <p className="text-sm text-red-500" role="alert">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-5 text-sm font-semibold text-[var(--text-inverse)] disabled:opacity-60"
            >
              {submitting ? "Sending…" : "Send Academy enquiry"}
            </button>
          </form>
        )}

        <div className="mt-8 flex flex-wrap gap-3 border-t border-[var(--border-subtle)] pt-6">
          <InquiryWhatsAppEmailRow whatsappHref={ACADEMY_WHATSAPP} email={VEYOMINT_CONTACT_EMAIL} />
          <p className="w-full text-xs text-[var(--text-muted)]">
            Data handled per our{" "}
            <Link href="/privacy" className="text-[var(--accent-tech-ink)] underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}

function ChipGroup({
  options,
  value,
  onChange,
}: {
  options: readonly CourseOption[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          aria-pressed={value === opt.value}
          onClick={() => onChange(opt.value)}
          className="filter-chip min-h-11"
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}