import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/guards";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { StudentProfileClient } from "@/components/academy/StudentProfileClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profile & Security — Veyomint Academy",
  robots: NOINDEX_ROBOTS,
};

export default async function StudentProfilePage() {
  let session;
  try {
    session = await requireUser();
  } catch {
    redirect("/login?callbackUrl=/academy/profile");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      email: true,
      phone: true,
      academy: { select: { name: true } },
    },
  });

  if (!user) redirect("/login");

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Link href="/academy/dashboard" className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-tech-ink)] hover:underline">
        ← My Courses
      </Link>
      <h1 className="mt-3 text-3xl font-bold">Profile &amp; Security</h1>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        Manage your personal contact details and account password.
      </p>

      <div className="mt-8">
        <StudentProfileClient
          initialName={user.name}
          initialPhone={user.phone ?? ""}
          email={user.email}
          academyName={user.academy?.name ?? "Veyomint Academy"}
        />
      </div>
    </main>
  );
}
