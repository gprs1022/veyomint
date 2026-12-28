import type { ReactNode } from "react";
import Link from "next/link";
import { VEYOMINT_CONTACT_EMAIL } from "@/lib/contact-email";

const CREATIVE_WHATSAPP = "https://wa.me/918815828455";

export function CreativeEnquiryShell({
  id = "contact",
  stepHint,
  children,
  footerExtra,
  showHeading = true,
}: {
  id?: string;
  stepHint: string;
  children: ReactNode;
  footerExtra?: ReactNode;
  showHeading?: boolean;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-24 border-t border-[var(--border-subtle)] py-14 sm:py-20"
      aria-labelledby="creative-enquiry-heading"
    >
      <div className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] border-t-2 border-t-[var(--accent-creative)] bg-[var(--bg-surface)] px-6 py-8 sm:px-10 sm:py-10">
        <p className="font-[var(--font-jetbrains-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
          Project enquiry
        </p>
        {showHeading ? (
          <h2
            id="creative-enquiry-heading"
            className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl"
          >
            Tell us what you want to create.
          </h2>
        ) : (
          <h2 id="creative-enquiry-heading" className="sr-only">
            Animation project enquiry
          </h2>
        )}
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">{stepHint}</p>
        <div className="mt-8">{children}</div>
        <div className="mt-8 flex flex-wrap gap-3 border-t border-[var(--border-subtle)] pt-6">
          {footerExtra}
          <a
            href={CREATIVE_WHATSAPP}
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