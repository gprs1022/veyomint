"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { VEYOMINT_CONTACT_EMAIL } from "@/lib/contact-email";

const BUILD_OPTIONS = [
  { value: "web_platform", label: "Web platform" },
  { value: "mobile_app", label: "Mobile app" },
  { value: "custom_software", label: "Custom software" },
  { value: "ai_automation", label: "AI automation" },
  { value: "exploring", label: "Exploring options" },
] as const;

const TIMELINE_OPTIONS = [
  { value: "asap", label: "ASAP" },
  { value: "1-3_months", label: "1–3 months" },
  { value: "3-6_months", label: "3–6 months" },
  { value: "flexible", label: "Flexible" },
] as const;

const INPUT_CLASS =
  "mt-1.5 block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)] focus:outline-none";

const TECH_WHATSAPP = "https://wa.me/917471178742";
const CALENDLY_URL = process.env.NEXT_PUBLIC_TECH_CALENDLY_URL?.trim();

export function TechnologyEnquiryPanel() {
  const [step, setStep] = useState<1 | 2>(1);
  const [buildType, setBuildType] = useState<string>(BUILD_OPTIONS[0].value);
  const [timeline, setTimeline] = useState<string>(TIMELINE_OPTIONS[1].value);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receiptId, setReceiptId] = useState<string | null>(null);

  async function submitForm(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (!email.trim() && !phone.trim()) {
      setError("Add an email or WhatsApp number so we can reply.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          inquiryType: "technology_project",
          message,
          metadata: {
            studio: "technology",
            buildType,
            timeline,
            sourcePath: "/services/technology",
          },
          website,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to submit your inquiry.");
        return;
      }
      setReceiptId(json.data.inquiryId);
    } catch {
      setError("Network error while sending your inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (receiptId) {
    return (
      <section id="tech-enquiry" className="border-t border-[var(--border-subtle)] py-12 sm:py-16" aria-live="polite">
        <div
          role="status"
          className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-8 sm:px-10"
        >
          <CheckCircle2 className="h-8 w-8 text-[var(--accent-creative)]" aria-hidden="true" />
          <h2 className="mt-4 text-2xl font-semibold text-[var(--text-primary)]">Inquiry received</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">Reference: {receiptId}. We reply within 24–48 business hours.</p>
        </div>
      </section>
    );
  }

  return (
    <section
      id="tech-enquiry"
      className="border-t border-[var(--border-subtle)] py-14 sm:py-20"
      aria-labelledby="tech-enquiry-heading"
    >
      <div className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] border-t-2 border-t-[var(--accent-creative)] bg-[var(--bg-surface)] px-6 py-8 sm:px-10 sm:py-10">
        <p className="font-[var(--font-jetbrains-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
          Project enquiry
        </p>
        <h2 id="tech-enquiry-heading" className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl">
          Start a Tech Project
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          Step {step} of 2 — tell us what you are building and when you need it.
        </p>

        {step === 1 ? (
          <div className="mt-8 space-y-8">
            <fieldset>
              <legend className="text-sm font-semibold text-[var(--text-primary)]">What are you building?</legend>
              <ChipGroup options={BUILD_OPTIONS} value={buildType} onChange={setBuildType} />
            </fieldset>
            <fieldset>
              <legend className="text-sm font-semibold text-[var(--text-primary)]">Timeline</legend>
              <ChipGroup options={TIMELINE_OPTIONS} value={timeline} onChange={setTimeline} />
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
              <Link
                href={`/contact?studio=technology&buildType=${encodeURIComponent(buildType)}&timeline=${encodeURIComponent(timeline)}`}
                className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--accent-creative-ink)] hover:underline"
              >
                Use full contact form instead
              </Link>
            </div>
          </div>
        ) : (
          <form className="mt-8 space-y-5" onSubmit={submitForm} noValidate>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              ← Back
            </button>
            <div>
              <label htmlFor="tech-name" className="text-sm font-medium text-[var(--text-primary)]">
                Name
              </label>
              <input
                id="tech-name"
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
                <label htmlFor="tech-email" className="text-sm font-medium text-[var(--text-primary)]">
                  Email
                </label>
                <input
                  id="tech-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={INPUT_CLASS}
                  autoComplete="email"
                />
              </div>
              <div>
                <label htmlFor="tech-phone" className="text-sm font-medium text-[var(--text-primary)]">
                  WhatsApp / phone
                </label>
                <input
                  id="tech-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={INPUT_CLASS}
                  autoComplete="tel"
                />
              </div>
            </div>
            <div>
              <label htmlFor="tech-message" className="text-sm font-medium text-[var(--text-primary)]">
                Brief
              </label>
              <textarea
                id="tech-message"
                required
                minLength={10}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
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
            {error && (
              <p className="text-sm text-red-500" role="alert">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-5 text-sm font-semibold text-[var(--text-inverse)] disabled:opacity-60"
            >
              {submitting ? "Sending…" : "Send inquiry"}
            </button>
          </form>
        )}

        <div className="mt-8 flex flex-wrap gap-3 border-t border-[var(--border-subtle)] pt-6">
          {CALENDLY_URL ? (
            <a
              href={CALENDLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)]"
            >
              Book a 15-minute call
            </a>
          ) : null}
          <a
            href={TECH_WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border-medium)] px-4 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-canvas)]"
          >
            Chat on WhatsApp
          </a>
          <a
            href={`mailto:${VEYOMINT_CONTACT_EMAIL}`}
            className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border-medium)] px-4 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-canvas)]"
          >
            Email
          </a>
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
  options: readonly { value: string; label: string }[];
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