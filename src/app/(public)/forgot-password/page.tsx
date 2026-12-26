import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/AuthForms";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  title: "Forgot Password",
  robots: NOINDEX_ROBOTS,
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Reset your password."
      subtitle="Enter your email and we will send a single-use reset link."
      footer={
        <Link href="/login" className="font-medium text-[var(--text-primary)] hover:underline">
          Back to sign in
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
