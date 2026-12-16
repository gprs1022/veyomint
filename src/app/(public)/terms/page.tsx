import type { Metadata } from "next";
import Link from "next/link";
import { VEYOMINT_CONTACT_EMAIL } from "@/lib/contact-email";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Service",
  description:
    "Terms governing client project engagements, digital product usage, and Veyomint Academy course enrollments.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Terms of Service" }]} />

      <h1 className="mt-6 font-display text-3xl font-bold sm:text-4xl">
        Terms of Service
      </h1>
      <p className="mt-3 text-xs text-[var(--text-muted)]">
        Last updated: December 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[var(--text-secondary)]">
        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            1. Scope of Website &amp; Services
          </h2>
          <p className="mt-2">
            Veyomint operates software engineering, AI automation, 2D/3D creative production, digital product publishing, and Veyomint Academy educational services. Custom client engagements are governed by mutually agreed project scopes, timelines, and written statements of work.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            2. Veyomint Academy Access
          </h2>
          <p className="mt-2">
            Paid course enrollments grant individual, non-transferable access to scheduled classes, course workspaces, and community channels for the active student account. Sharing invite links, lesson recordings, or paid training materials outside enrolled cohorts is prohibited.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            3. Intellectual Property
          </h2>
          <p className="mt-2">
            Brand trademarks, website software, original product assets, and Academy curriculum remain the property of Veyomint unless explicitly assigned in a signed client agreement.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            4. Contact
          </h2>
          <p className="mt-2">
            Questions regarding these terms may be sent to{" "}
            <a
              href={`mailto:${VEYOMINT_CONTACT_EMAIL}`}
              className="text-[var(--accent-tech-ink)] underline"
            >
              {VEYOMINT_CONTACT_EMAIL}
            </a>{" "}
            or via{" "}
            <Link href="/contact" className="text-[var(--accent-tech-ink)] underline">
              /contact
            </Link>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
