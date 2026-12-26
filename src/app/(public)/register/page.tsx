import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/AuthForms";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { sanitizeCallbackUrl } from "@/modules/auth/auth.schema";

export const metadata: Metadata = {
  title: "Create account — Veyomint",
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
    <AuthShell
      title="Create your account."
      subtitle="One sign-in for the Creative Store and the Academy. We email a verification link before your first sign-in."
    >
      <RegisterForm callbackUrl={safeCallback} />
    </AuthShell>
  );
}
