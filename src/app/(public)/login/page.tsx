import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/AuthForms";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { sanitizeCallbackUrl } from "@/modules/auth/auth.schema";

export const metadata: Metadata = {
  title: "Sign In",
  robots: NOINDEX_ROBOTS,
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; email?: string; verified?: string }>;
}) {
  const params = await searchParams;
  const safeCallback = params.callbackUrl
    ? sanitizeCallbackUrl(params.callbackUrl)
    : undefined;

  return (
    <main className="mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <h1 className="text-2xl font-bold">Sign in to Veyomint</h1>
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">
          Access your Veyomint Academy courses, WhatsApp &amp; Telegram communities, and live classes.
        </p>
        <div className="mt-6">
          <LoginForm
            callbackUrl={safeCallback}
            initialEmail={params.email ?? ""}
            verified={params.verified === "1"}
          />
        </div>
      </div>
    </main>
  );
}
