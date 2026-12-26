"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { trackConversionEvent } from "@/lib/analytics";

const INPUT_CLASS =
  "mt-1.5 block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)] focus:outline-none";

const INQUIRY_OPTIONS = [
  { value: "mobile", label: "Mobile App Development (Flutter / Android)" },
  { value: "web", label: "Full-Stack Web Platform (Next.js / PostgreSQL)" },
  { value: "animation", label: "2D / 3D Animation & Creator Studio" },
  { value: "integrated", label: "Product Engineering + Storytelling Bundle" },
  { value: "ai", label: "Practical AI & Workflow Automation" },
  { value: "product_support", label: "Product Support" },
];

const BUDGET_OPTIONS = [
  { value: "", label: "Select budget range (optional)" },
  { value: "starter", label: "Starter / MVP Build" },
  { value: "growth", label: "Production Build" },
  { value: "enterprise", label: "Full System & Multi-Discipline" },
  { value: "undecided", label: "To be scoped together" },
];

interface ContactFormProps {
  defaultInquiryType?: string;
  lockInquiryType?: boolean;
  metadata?: {
    studio?: string;
    serviceSlug?: string;
    productSlug?: string;
    sourcePath?: string;
  };
  submitLabel?: string;
}

export function ContactForm({
  defaultInquiryType = "web",
  lockInquiryType = false,
  metadata,
  submitLabel = "Send Project Inquiry",
}: ContactFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [inquiryType, setInquiryType] = useState(defaultInquiryType);
  const [budgetTier, setBudgetTier] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receiptId, setReceiptId] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          inquiryType,
          budgetTier,
          message,
          metadata,
          website,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to submit your inquiry.");
        return;
      }
      setReceiptId(json.data.inquiryId);
      trackConversionEvent("generate_lead", {
        inquiry_type: inquiryType,
        studio: metadata?.studio ?? "general",
      });
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch {
      setError("Network error while sending your inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (receiptId) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] p-6"
      >
        <div className="flex items-center gap-2.5 text-[var(--accent-creative-ink)]">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          <h3 className="text-lg font-semibold">Inquiry received</h3>
        </div>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Thank you for reaching out to Veyomint. We respond within 24–48 business hours.
        </p>
        <p className="mt-3 font-[var(--font-jetbrains-mono)] text-xs text-[var(--text-muted)]">
          Reference ID: {receiptId}
        </p>
        <button
          type="button"
          onClick={() => setReceiptId(null)}
          className="mt-5 rounded-lg border border-[var(--border-medium)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-white/5"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-400/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200"
        >
          {error}
        </div>
      )}

      {/* Hidden honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="block text-sm font-medium text-[var(--text-secondary)]">
            Full name
          </label>
          <input
            id="contact-name"
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={INPUT_CLASS}
            placeholder="Your name"
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="block text-sm font-medium text-[var(--text-secondary)]">
            Email address
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={INPUT_CLASS}
            placeholder="you@company.com"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-phone" className="block text-sm font-medium text-[var(--text-secondary)]">
            Phone / WhatsApp <span className="text-xs text-[var(--text-muted)]">(Optional)</span>
          </label>
          <input
            id="contact-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={INPUT_CLASS}
            placeholder="+91 98765 43210"
          />
        </div>

        {!lockInquiryType && (
          <div>
            <label htmlFor="contact-type" className="block text-sm font-medium text-[var(--text-secondary)]">
              Inquiry type
            </label>
            <select
              id="contact-type"
              value={inquiryType}
              onChange={(e) => setInquiryType(e.target.value)}
              className={INPUT_CLASS}
            >
              {INQUIRY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {!lockInquiryType && (
        <div>
          <label htmlFor="contact-budget" className="block text-sm font-medium text-[var(--text-secondary)]">
            Project scope / budget
          </label>
          <select
            id="contact-budget"
            value={budgetTier}
            onChange={(e) => setBudgetTier(e.target.value)}
            className={INPUT_CLASS}
          >
            {BUDGET_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label htmlFor="contact-message" className="block text-sm font-medium text-[var(--text-secondary)]">
          Project brief or details
        </label>
        <textarea
          id="contact-message"
          required
          minLength={10}
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={INPUT_CLASS}
          placeholder="Describe your goal, timeline, or question..."
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="flex h-11 w-full items-center justify-center rounded-lg bg-[var(--accent-creative)] px-5 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90 disabled:opacity-50"
      >
        {submitting ? "Sending..." : submitLabel}
      </button>
    </form>
  );
}
