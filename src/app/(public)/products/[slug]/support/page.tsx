import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedProductBySlug } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { ContactForm } from "@/components/cms/ContactForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);
  if (!product) return { title: "Product Support" };
  return buildPageMetadata({
    title: `${product.name} — Support`,
    description: `FAQs, data deletion guide, and direct support for ${product.name}.`,
    path: `/products/${product.slug}/support`,
  });
}

export default async function ProductSupportPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);
  if (!product) notFound();

  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Products", href: "/products" },
          { label: product.name, href: `/products/${product.slug}` },
          { label: "Support" },
        ]}
        className="mb-4"
      />
      <Link
        href={`/products/${product.slug}`}
        className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-tech-ink)] hover:underline"
      >
        ← Back to {product.name}
      </Link>

      <h1 className="mt-4 text-3xl font-bold">Support — {product.name}</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        Direct support email:{" "}
        <a href={`mailto:${product.supportEmail}`} className="text-[var(--accent-tech-ink)] underline">
          {product.supportEmail}
        </a>
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <section className="space-y-4 lg:col-span-6">
          <h2 className="text-xl font-bold">Frequently Asked Questions</h2>
          {product.faqs.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">
              Use the support form to contact our team directly.
            </p>
          ) : (
            product.faqs.map((item) => (
              <div
                key={item.question}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
              >
                <h3 className="text-sm font-semibold">{item.question}</h3>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{item.answer}</p>
              </div>
            ))
          )}
        </section>

        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-6">
          <h2 className="text-xl font-bold">Submit a Support Request</h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Include your Android device model and app version if reporting a bug.
          </p>
          <div className="mt-5">
            <ContactForm
              defaultInquiryType="product_support"
              lockInquiryType
              metadata={{
                productSlug: product.slug,
                sourcePath: `/products/${product.slug}/support`,
              }}
              submitLabel="Send Support Request"
            />
          </div>
        </section>
      </div>
    </main>
  );
}
