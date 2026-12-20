import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/guards";
import { AccountProfileClient } from "@/components/account/AccountProfileClient";

type Props = { searchParams: Promise<{ interests?: string }> };

export default async function AccountProfilePage({ searchParams }: Props) {
  let session;
  try {
    session = await requireUser();
  } catch {
    redirect("/login?callbackUrl=/account/profile");
  }

  const query = await searchParams;
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: session.user.id },
    select: {
      name: true,
      email: true,
      phone: true,
      username: true,
      avatarUrl: true,
      bio: true,
      country: true,
      companyName: true,
      socialLinksJson: true,
      customerRole: true,
      academy: { select: { name: true } },
    },
  });

  const social = user.socialLinksJson as Record<string, string> | null;

  return (
    <>
      <h1 className="text-2xl font-semibold text-[var(--text-primary)]">My profile</h1>
      <p className="mt-1 text-sm text-[var(--text-muted)]">One profile across Veyomint Store, Academy, and Creative Studio.</p>
      <div className="mt-8">
        <AccountProfileClient
          initial={{
            name: user.name,
            email: user.email,
            phone: user.phone ?? "",
            username: user.username ?? "",
            avatarUrl: user.avatarUrl ?? "",
            bio: user.bio ?? "",
            country: user.country ?? "",
            companyName: user.companyName ?? "",
            website: social?.website ?? "",
          }}
          customerRole={user.customerRole}
          academyName={user.academy?.name ?? "Veyomint Academy"}
          interestsSaved={query.interests === "updated"}
        />
      </div>
    </>
  );
}