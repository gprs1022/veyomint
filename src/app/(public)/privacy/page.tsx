import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Veyomint website and Academy privacy policy.",
};

export default function WebsitePrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold">Veyomint Privacy Policy</h1>
      <p className="mt-4 text-sm text-[var(--text-secondary)]">
        We collect only the information needed to respond to project inquiries, process Academy enrollments, and deliver course access. Product-specific mobile app policies are hosted on each product&apos;s dedicated privacy page under{" "}
        <Link href="/products" className="text-cyan-300 underline">
          /products
        </Link>
        .
      </p>
    </main>
  );
}
