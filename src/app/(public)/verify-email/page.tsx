import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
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
    <AuthShell
      title="Verify your email."
      subtitle="Confirm your email address to activate your Veyomint account and sign in."
    >
      <VerifyEmailView
        token={params.token ?? ""}
        initialEmail={params.email ?? ""}
        sent={params.sent === "1"}
        callbackUrl={safeCallback}
      />
    </AuthShell>
  );
}
