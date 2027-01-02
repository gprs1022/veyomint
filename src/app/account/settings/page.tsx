import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/guards";
import { AccountInterestsClient } from "@/components/account/AccountInterestsClient";
import { StudentProfileClient } from "@/components/academy/StudentProfileClient";

export default async function AccountSettingsPage() {
  let session;
  try {
    session = await requireUser();
  } catch {
    redirect("/login?callbackUrl=/account/settings");
  }

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: session.user.id },
    select: {
      name: true,
      phone: true,
      email: true,
      customerRole: true,
      academy: { select: { name: true } },
    },
  });

  return (
    <>
      <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Settings</h1>
      <p className="mt-1 text-sm text-[var(--text-muted)]">Password, sessions, and sign-in preferences.</p>

      <section className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="text-lg font-bold">Sign-in preference</h2>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Used for routing only. Does not grant course or store access.
        </p>
        <div className="mt-4">
          <AccountInterestsClient initialRole={user.customerRole} redirectAfterSave={false} />
        </div>
      </section>

      <div className="mt-8">
        <StudentProfileClient
          initialName={user.name ?? ""}
          initialPhone={user.phone ?? ""}
          email={user.email}
          academyName={user.academy?.name ?? "Veyomint Academy"}
          securityOnly
        />
      </div>
    </>
  );
}