"use client";

import React, { useMemo, useState } from "react";
import { INPUT_CLASS, FORM_ERROR_CLASS } from "@/components/cms/contact-form-styles";
import { InquiryReceiptCard } from "@/components/cms/InquiryReceiptCard";
import { useSubmitInquiry } from "@/components/cms/useSubmitInquiry";
import { createInquirySchema } from "@/modules/cms/inquiries.schema";

const INQUIRY_OPTIONS = [
  { value: "mobile", label: "Mobile App Development (Flutter / Android)" },
  { value: "web", label: "Full-Stack Web Platform (Next.js / PostgreSQL)" },
  { value: "animation", label: "2D / 3D Animation & Creator Studio" },
  { value: "integrated", label: "Product Engineering + Storytelling Bundle" },
  { value: "ai", label: "Practical AI & Workflow Automation" },
  { value: "product_support", label: "Product Support" },
];

const BUDGET_OPTIONS = [
  { value: "", label: "Select budget range" },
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
    buildType?: string;
    timeline?: string;
  };
  defaultMessage?: string;
  submitLabel?: string;
}

export function ContactForm({
  defaultInquiryType = "web",
  lockInquiryType = false,
  metadata,
  defaultMessage = "",
  submitLabel = "Send Project Inquiry",
}: ContactFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [inquiryType, setInquiryType] = useState(defaultInquiryType);
  const [budgetTier, setBudgetTier] = useState("");
  const [message, setMessage] = useState(defaultMessage);
  const [website, setWebsite] = useState("");
  const { submit, error, submitting, receiptId, clearReceipt } = useSubmitInquiry({
    metadata,
    inquiryTypeForAnalytics: defaultInquiryType,
  });

  const canSubmit = useMemo(() => {
    const parsed = createInquirySchema.safeParse({
      name,
      email,
      phone,
      inquiryType,
      budgetTier,
      message,
      metadata,
      website,
    });
    const budgetSelected = lockInquiryType || budgetTier.trim().length > 0;
    return parsed.success && budgetSelected;
  }, [name, email, phone, inquiryType, budgetTier, message, metadata, website, lockInquiryType]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const ok = await submit({
      name,
      email,
      phone,
      inquiryType,
      budgetTier,
      message,
      metadata,
      website,
    });
    if (ok) {
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    }
  }

  if (receiptId) {
    return <InquiryReceiptCard receiptId={receiptId} onSendAnother={clearReceipt} />;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && (
        <div role="alert" className={FORM_ERROR_CLASS}>
          {error}
        </div>
      )}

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
            required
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
        disabled={submitting || !canSubmit}
        className="flex h-11 w-full items-center justify-center rounded-lg bg-[var(--accent-creative)] px-5 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {submitting ? "Sending..." : submitLabel}
      </button>
    </form>
  );
}