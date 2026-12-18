"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";

const INPUT_CLASS =
  "mt-1.5 block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)] focus:outline-none";

export function JobApplicationForm({
  jobSlug,
  jobTitle,
}: {
  jobSlug: string;
  jobTitle: string;
}) {
  const [applicantName, setApplicantName] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch(`/api/careers/${encodeURIComponent(jobSlug)}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicantName,
          applicantEmail,
          portfolioUrl,
          message,
          website,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to submit application.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Network error while submitting application.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] p-6"
      >
        <div className="flex items-center gap-2 text-[var(--accent-creative-ink)]">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          <h3 className="text-lg font-semibold">Application submitted</h3>
        </div>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Your application for {jobTitle} has been recorded. We review portfolios directly and reach out if there is a fit.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && (
        <div role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-[var(--text-primary)]">
          {error}
        </div>
      )}

      <div className="hidden" aria-hidden="true">
        <label htmlFor="job-website">Website</label>
        <input
          id="job-website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="job-name" className="block text-sm font-medium text-[var(--text-secondary)]">
          Full name
        </label>
        <input
          id="job-name"
          type="text"
          required
          value={applicantName}
          onChange={(e) => setApplicantName(e.target.value)}
          className={INPUT_CLASS}
          placeholder="Your full name"
        />
      </div>

      <div>
        <label htmlFor="job-email" className="block text-sm font-medium text-[var(--text-secondary)]">
          Email address
        </label>
        <input
          id="job-email"
          type="email"
          required
          value={applicantEmail}
          onChange={(e) => setApplicantEmail(e.target.value)}
          className={INPUT_CLASS}
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label htmlFor="job-portfolio" className="block text-sm font-medium text-[var(--text-secondary)]">
          Portfolio / GitHub / Showreel URL
        </label>
        <input
          id="job-portfolio"
          type="url"
          required
          value={portfolioUrl}
          onChange={(e) => setPortfolioUrl(e.target.value)}
          className={INPUT_CLASS}
          placeholder="https://github.com/yourhandle"
        />
      </div>

      <div>
        <label htmlFor="job-note" className="block text-sm font-medium text-[var(--text-secondary)]">
          Short note <span className="text-xs text-[var(--text-muted)]">(Optional)</span>
        </label>
        <textarea
          id="job-note"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={INPUT_CLASS}
          placeholder="Share relevant work or context..."
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="flex h-11 w-full items-center justify-center rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90 disabled:opacity-50"
      >
        {submitting ? "Submitting..." : "Submit Application"}
      </button>
    </form>
  );
}
