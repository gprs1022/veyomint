import type { Metadata } from "next";
import { VerifyEmailView } from "@/components/auth/AuthForms";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { sanitizeCallbackUrl } from "@/modules/auth/auth.schema";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Verify Email",
  robots: NOINDEX_ROBOTS,
};

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{
    token?: string;
    email?: string;
    sent?: string;
    callbackUrl?: string;
  }>;
}) {
  const params = await searchParams;
  const safeCallback = params.callbackUrl
    ? sanitizeCallbackUrl(params.callbackUrl)
    : undefined;

  return (
    <main className="mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <h1 className="text-2xl font-bold">Verify your email</h1>
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">
          Confirm your email address to activate your Veyomint account and sign in.
        </p>
        <div className="mt-6">
          <VerifyEmailView
            token={params.token ?? ""}
            initialEmail={params.email ?? ""}
            sent={params.sent === "1"}
            callbackUrl={safeCallback}
          />
        </div>
      </div>
    </main>
  );
}
