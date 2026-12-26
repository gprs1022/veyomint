import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/AuthForms";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  title: "Choose New Password",
  robots: NOINDEX_ROBOTS,
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;
  const token = params.token ?? "";

  return (
    <AuthShell
      title="Choose a new password."
      subtitle="Updating your password signs out all your other active sessions."
    >
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <div className="space-y-4">
          <p
            role="alert"
            className="rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
          >
            Missing password reset token. Please request a new reset link.
          </p>
          <div className="flex flex-col gap-2.5">
            <Link
              href="/forgot-password"
              className="flex h-10 w-full items-center justify-center rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
            >
              Request a new reset link
            </Link>
            <Link
              href="/login"
              className="flex h-10 w-full items-center justify-center rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-4 text-sm font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-hover)]"
            >
              Back to Sign In
            </Link>
          </div>
        </div>
      )}
    </AuthShell>
  );
}
