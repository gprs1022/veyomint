import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AccountShell, type AccountShellNavUser } from "@/components/account/AccountShell";
import { AuthenticatedCompactFooter } from "@/components/account/AuthenticatedCompactFooter";
import { requireUser } from "@/lib/auth/guards";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { listUserCapabilities } from "@/modules/account/capabilities.repo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Account — Veyomint",
  robots: NOINDEX_ROBOTS,
};

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  let session;
  try {
    session = await requireUser();
  } catch {
    redirect("/login?callbackUrl=/account");
  }

  const capabilities = await listUserCapabilities(session.user.id);
  const shellUser: AccountShellNavUser = {
    name: session.user.name,
    role: session.user.role,
    staffAcademyName: session.user.staffAcademy?.name ?? null,
    capabilities,
  };

  return (
    <main data-auth-workspace="" className="min-h-[60vh] bg-[var(--bg-canvas)]">
      <Suspense fallback={<div className="px-4 py-10 text-sm text-[var(--text-muted)]">Loading…</div>}>
        <AccountShell user={shellUser}>{children}</AccountShell>
      </Suspense>
      <div className="mx-auto max-w-6xl px-4 pb-10 lg:px-6">
        <AuthenticatedCompactFooter />
      </div>
    </main>
  );
}