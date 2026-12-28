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
            1. Legal Entity &amp; Data Controller
          </h2>
          <p className="mt-2">
            Veyomint (operating at veyomint.com) is the data controller for personal information collected through this website,
            Veyomint Academy, and Veyomint Creative Store checkout flows, unless a separate signed agreement names another entity.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            2. Information We Collect
          </h2>
          <p className="mt-2">
            We collect only the details necessary to respond to project inquiries, review job applications, verify student accounts, process Veyomint Academy enrollments, and deliver course workspace access. This includes your name, email address, phone number (when optionally submitted), and project requirements.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            3. Payments &amp; Security
          </h2>
          <p className="mt-2">
            Academy course payments are processed through Razorpay. Veyomint does not store full card numbers or banking credentials on our servers; we store verified payment order identifiers, enrollment records, and server-issued session cookies required for account security.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            4. Product-Specific Policies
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
            5. Creative Store Orders &amp; Licensing
          </h2>
          <p className="mt-2">
            When you purchase digital assets on{" "}
            <Link href="/store" className="text-[var(--accent-tech-ink)] underline">
              Veyomint Creative Store
            </Link>
            , we store your account email, order receipt identifiers, licensed SKU, and download audit metadata required to verify commercial use. We do not sell your purchase history to third parties.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            6. Cookies &amp; Local Storage
          </h2>
          <p className="mt-2">
            We use strictly necessary browser storage for signed-in sessions and anonymous cart state on the Store. Payment checkout may set additional cookies controlled by Razorpay during the payment window. We do not use third-party advertising cookies on veyomint.com marketing pages.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            7. Processors &amp; Infrastructure
          </h2>
          <p className="mt-2">
            We use vetted infrastructure and service providers to operate the site, including hosting (e.g. Vercel), PostgreSQL database hosting, transactional email (Resend), and payment processing (Razorpay). These providers process data only to deliver the service we instruct them to perform.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            8. Retention &amp; Security Measures
          </h2>
          <p className="mt-2">
            Inquiry and enrollment records are retained while your relationship with Veyomint is active and for a reasonable period afterward for billing, tax, fraud prevention, and support. You may request deletion where law permits and where we no longer require the record for legal or contractual obligations.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            9. Regional Rights (India DPDP, GDPR, CCPA)
          </h2>
          <p className="mt-2">
            India: grievances under the Digital Personal Data Protection Act, 2023 may be emailed to{" "}
            <a href={`mailto:${VEYOMINT_CONTACT_EMAIL}`} className="text-[var(--accent-tech-ink)] underline">
              {VEYOMINT_CONTACT_EMAIL}
            </a>{" "}
            with subject line <strong>Privacy Grievance — Veyomint</strong>. UK/EU and California residents may exercise applicable access, correction, deletion, or portability rights using the same contact channel; we verify requests before disclosing data.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            10. International Transfers
          </h2>
          <p className="mt-2">
            If you access veyomint.com from outside India, data may be processed in India and on infrastructure used by our subprocessors. Where required, we rely on Standard Contractual Clauses, the UK International Data Transfer Addendum, or equivalent safeguards.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            11. Children&apos;s Privacy
          </h2>
          <p className="mt-2">
            Veyomint Academy and marketing sites are not directed at children under 13 (or under 16 in the EU without parental consent). We do not knowingly collect personal data from children; contact us to request deletion if you believe we received a child&apos;s data in error.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            12. Contact &amp; Data Requests
          </h2>
          <p className="mt-2">
            To request access, correction, or deletion of personal data stored for website inquiries, Store orders, or Academy accounts, contact{" "}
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
