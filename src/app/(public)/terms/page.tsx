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
            1. Legal Entity &amp; Services Scope
          </h2>
          <p className="mt-2">
            These terms apply to Veyomint (veyomint.com) — a technology and creator studio offering software engineering, AI automation, 2D/3D creative production, Creative Store digital assets, marketplace creator bookings, and Veyomint Academy courses. Custom client work is governed by mutually agreed scopes and signed statements of work when provided.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            2. International Pricing, Taxes &amp; Milestones
          </h2>
          <p className="mt-2">
            Quotes may be issued in INR, USD, or GBP as stated in your proposal. Applicable GST, VAT, or sales taxes are shown at checkout or on invoices. Client engagements bill against written milestones; Academy and Store purchases bill at published checkout prices unless a custom agreement states otherwise.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            3. Veyomint Academy Access
          </h2>
          <p className="mt-2">
            Paid course enrollments grant individual, non-transferable access to scheduled classes, course workspaces, and community channels for the active student account. Sharing invite links, lesson recordings, or paid training materials outside enrolled cohorts is prohibited.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            4. Intellectual Property
          </h2>
          <p className="mt-2">
            Brand trademarks, website software, original product assets, and Academy curriculum remain the property of Veyomint unless explicitly assigned in a signed client agreement.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            5. Creative Store &amp; Marketplace Licensing
          </h2>
          <p className="mt-2">
            Digital assets sold on{" "}
            <Link href="/store" className="text-[var(--accent-tech-ink)] underline">
              Veyomint Creative Store
            </Link>{" "}
            are licensed for use under the terms shown at checkout and on each product page unless a separate written agreement states otherwise. Verified creators listed on{" "}
            <Link href="/store/creators" className="text-[var(--accent-tech-ink)] underline">
              /store/creators
            </Link>{" "}
            are engaged through Veyomint-mediated intake — not direct personal contracts with unpublished contact details. Redistribution of source files, resale of unmodified assets, or sublicensing is prohibited unless the license explicitly allows it.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            6. Payments, Refunds &amp; Cancellations
          </h2>
          <p className="mt-2">
            Academy enrollments and Store purchases are generally non-refundable once digital access or download rights are granted, except where Indian consumer law requires otherwise or Veyomint confirms a billing error in writing. Custom client engagements follow the milestones and cancellation terms in the signed statement of work.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            7. Client Work &amp; Custom IP
          </h2>
          <p className="mt-2">
            Unless a signed agreement assigns copyright differently, custom software, designs, and animation deliverables created under a paid client engagement transfer to the client only after full payment of agreed milestones. Veyomint retains the right to showcase non-confidential work in its portfolio unless a valid NDA prohibits it.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            8. YouTube &amp; Platform Monetization
          </h2>
          <p className="mt-2">
            Animation deliverables are production assets — YouTube, Instagram, or other platform monetization, copyright strikes, and ad suitability remain subject to each platform&apos;s policies and the client&apos;s channel standing. Veyomint does not guarantee Partner Program approval or revenue outcomes.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            9. NDA &amp; Confidentiality
          </h2>
          <p className="mt-2">
            Mutual NDAs are available on request for custom engagements. Client-provided scripts, unreleased product roadmaps, and student community links must not be shared outside enrolled accounts or signed project teams without written permission.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            10. Disclaimers &amp; Liability
          </h2>
          <p className="mt-2">
            Services and digital products are provided on an &quot;as available&quot; basis. To the maximum extent permitted by law, Veyomint&apos;s aggregate liability arising from use of this website or purchased digital goods is limited to the amount you paid to Veyomint for the specific order giving rise to the claim in the twelve months before the event.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            11. Governing Law &amp; Disputes
          </h2>
          <p className="mt-2">
            These terms are governed by the laws of India. Courts at Noida, Uttar Pradesh shall have primary jurisdiction, subject to mandatory consumer protections in your home jurisdiction. Parties agree to attempt good-faith remote mediation before litigation where practical.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            12. Legal Notices &amp; Contact
          </h2>
          <p className="mt-2">
            Questions regarding these terms may be sent to{" "}
            <a
              href={`mailto:${VEYOMINT_CONTACT_EMAIL}`}
              className="text-[var(--accent-tech-ink)] underline"
            >
              {VEYOMINT_CONTACT_EMAIL}
            </a>{" "}
            or via our{" "}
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
