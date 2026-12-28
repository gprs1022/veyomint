import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedProductBySlug } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);
  if (!product) return { title: "Privacy Policy" };
  return buildPageMetadata({
    title: `${product.name} — Privacy Policy`,
    description: `Official privacy policy and data disclosure for ${product.name}.`,
    path: `/products/${product.slug}/privacy`,
  });
}

export default async function ProductPrivacyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);
  if (!product) notFound();

  const policy = product.privacyPolicy;

  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Products", href: "/products" },
          { label: product.name, href: `/products/${product.slug}` },
          { label: "Privacy Policy" },
        ]}
        className="mb-4"
      />
      <Link
        href={`/products/${product.slug}`}
        className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-tech-ink)] hover:underline"
      >
        ← Back to {product.name}
      </Link>

      <h1 className="mt-4 text-3xl font-bold">Privacy Policy — {product.name}</h1>
      <div className="mt-3 flex flex-wrap gap-3 text-xs text-[var(--text-muted)]">
        {policy.effectiveDate && <span>Effective Date: {policy.effectiveDate}</span>}
        {policy.lastReviewed && <span>Last Reviewed: {policy.lastReviewed}</span>}
        {product.packageName && (
          <span className="font-[var(--font-jetbrains-mono)]">Package: {product.packageName}</span>
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-2 text-xs">
        {policy.dataCollected.length === 0 && policy.thirdParties.length === 0 && (
          <span className="rounded-full bg-[var(--accent-creative-bg)] px-3 py-1 font-semibold text-[var(--accent-creative-ink)]">
            Zero Personal Data Collected
          </span>
        )}
        {policy.dataCollected.length === 0 && policy.thirdParties.length > 0 && (
          <span className="rounded-full border border-[var(--border-medium)] bg-[var(--bg-subtle)] px-3 py-1 font-semibold text-[var(--text-primary)]">
            On-Device Core Processing • Third-Party SDKs Disclosed
          </span>
        )}
        {policy.coppaCompliant && (
          <span className="rounded-full bg-[var(--accent-tech-bg)] px-3 py-1 font-semibold text-[var(--accent-tech-ink)]">
            COPPA / Families Compliant
          </span>
        )}
        {policy.gdprCompliant && (
          <span className="rounded-full border border-[var(--border-medium)] px-3 py-1 text-[var(--text-secondary)]">
            GDPR Compliant
          </span>
        )}
      </div>

      <section className="mt-8 space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)]">
        <div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            1. Data Collection
          </h2>
          {policy.dataCollected.length === 0 && policy.thirdParties.length === 0 ? (
            <p className="mt-2">
              {product.name} does not collect, store, or transmit personal information, user identifiers, or device files to external servers.
            </p>
          ) : policy.dataCollected.length === 0 ? (
            <p className="mt-2">
              {product.name} keeps your user files and app progress locally on your device and does not upload them to Veyomint servers. However, third-party SDKs listed in Section 2 may collect device identifiers, IP address, or basic diagnostics as governed by their own privacy policies.
            </p>
          ) : (
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {policy.dataCollected.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            2. Third-Party Services &amp; SDKs
          </h2>
          {policy.thirdParties.length === 0 ? (
            <p className="mt-2">No third-party tracking or data-collecting SDKs are integrated.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {policy.thirdParties.map((tp) => (
                <li key={tp.name} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-3">
                  <div className="font-semibold text-[var(--text-primary)]">{tp.name}</div>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">{tp.purpose}</p>
                  <a
                    href={tp.privacyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-xs text-[var(--accent-tech-ink)] underline"
                  >
                    Provider Privacy Policy
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            3. Data Retention &amp; Deletion
          </h2>
          <p className="mt-2">{policy.retentionPolicy}</p>
          <p className="mt-2 font-medium text-[var(--text-primary)]">
            How to delete your data:
          </p>
          <p className="mt-1">{policy.deletionInstructions}</p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            4. Privacy Contact
          </h2>
          <p className="mt-2">
            Questions about this policy can be sent to{" "}
            <a
              href={`mailto:${policy.contactEmail}`}
              className="text-[var(--accent-tech-ink)] underline"
            >
              {policy.contactEmail}
            </a>{" "}
            or submitted via our{" "}
            <Link href={`/products/${product.slug}/support`} className="text-[var(--accent-tech-ink)] underline">
              Product Support page
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
