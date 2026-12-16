import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/AuthForms";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  title: "Forgot Password",
  robots: NOINDEX_ROBOTS,
};

export default function ForgotPasswordPage() {
  return (
    <main className="mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <h1 className="text-2xl font-bold">Reset your password</h1>
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">
          Enter your email and we will send a single-use password reset link.
        </p>
        <div className="mt-6">
          <ForgotPasswordForm />
        </div>
        <p className="mt-4 text-center text-sm text-[var(--text-muted)]">
          <Link href="/login" className="text-cyan-300 hover:text-cyan-200">
            Back to Sign In
          </Link>
        </p>
      </div>
    </main>
  );
}
