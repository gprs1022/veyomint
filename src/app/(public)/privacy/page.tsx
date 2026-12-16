import type { Metadata } from "next";
import Link from "next/link";
import { VEYOMINT_CONTACT_EMAIL } from "@/lib/contact-email";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "How Veyomint collects, protects, and manages inquiry, account, Academy enrollment, and product support information.",
  path: "/privacy",
});

export default function WebsitePrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} />

      <h1 className="mt-6 font-display text-3xl font-bold sm:text-4xl">
        Veyomint Privacy Policy
      </h1>
      <p className="mt-3 text-xs text-[var(--text-muted)]">
        Last updated: December 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[var(--text-secondary)]">
        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            1. Information We Collect
          </h2>
          <p className="mt-2">
            We collect only the details necessary to respond to project inquiries, review job applications, verify student accounts, process Veyomint Academy enrollments, and deliver course workspace access. This includes your name, email address, phone number (when optionally submitted), and project requirements.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            2. Payments &amp; Security
          </h2>
          <p className="mt-2">
            Academy course payments are processed through Razorpay. Veyomint does not store full card numbers or banking credentials on our servers; we store verified payment order identifiers, enrollment records, and server-issued session cookies required for account security.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            3. Product-Specific Policies
          </h2>
          <p className="mt-2">
            Mobile apps and games published by Veyomint maintain dedicated privacy and support documentation on each product&apos;s page under{" "}
            <Link href="/products" className="text-[var(--accent-tech-ink)] underline">
              /products
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            4. Contact &amp; Data Requests
          </h2>
          <p className="mt-2">
            To request access, correction, or deletion of personal data stored for website inquiries or Academy accounts, contact{" "}
            <a
              href={`mailto:${VEYOMINT_CONTACT_EMAIL}`}
              className="text-[var(--accent-tech-ink)] underline"
            >
              {VEYOMINT_CONTACT_EMAIL}
            </a>{" "}
            or visit our{" "}
            <Link href="/contact" className="text-[var(--accent-tech-ink)] underline">
              Contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
