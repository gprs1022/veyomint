import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/AuthForms";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { sanitizeCallbackUrl } from "@/modules/auth/auth.schema";

export const metadata: Metadata = {
  title: "Create Student Account",
  robots: NOINDEX_ROBOTS,
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const params = await searchParams;
  const safeCallback = params.callbackUrl
    ? sanitizeCallbackUrl(params.callbackUrl)
    : undefined;

  return (
    <main className="mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <h1 className="text-2xl font-bold">Create your student account</h1>
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">
          Register once to enroll in Veyomint Academy animation courses. We&apos;ll send a verification link to your email before your first sign-in.
        </p>
        <div className="mt-6">
          <RegisterForm callbackUrl={safeCallback} />
        </div>
      </div>
    </main>
  );
}
