import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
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

  const subtitle =
    safeCallback?.startsWith("/super-admin") || safeCallback?.startsWith("/admin")
      ? "Sign in to manage Veyomint operations, CMS content, Academy settings, and the Creative Store."
      : safeCallback?.startsWith("/academy-admin")
        ? "Sign in to your scoped Academy Admin workspace for batches, students, and live classes."
        : "Sign in to reach your Academy courses, batch communities, and live classes.";

  return (
    <AuthShell
      title="Welcome back."
      subtitle={subtitle}
    >
      <LoginForm
        callbackUrl={safeCallback}
        initialEmail={params.email ?? ""}
        verified={params.verified === "1"}
      />
    </AuthShell>
  );
}
