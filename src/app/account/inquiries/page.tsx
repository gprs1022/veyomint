import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/guards";

export default async function AccountInquiriesPage() {
  let session;
  try {
    session = await requireUser();
  } catch {
    redirect("/login?callbackUrl=/account/inquiries");
  }

  const inquiries = await prisma.contactInquiry.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      inquiryType: true,
      status: true,
      createdAt: true,
      message: true,
    },
  });

  return (
    <>
      <h1 className="text-2xl font-semibold text-[var(--text-primary)]">My inquiries</h1>
      <p className="mt-1 text-sm text-[var(--text-muted)]">Project and creator applications linked to your account.</p>
      {inquiries.length === 0 ? (
        <p className="mt-8 text-sm text-[var(--text-muted)]">
          No inquiries yet.{" "}
          <Link href="/contact" className="text-[var(--accent-tech-ink)] hover:underline">
            Contact us
          </Link>
        </p>
      ) : (
        <ul className="mt-8 space-y-3">
          {inquiries.map((inq) => (
            <li
              key={inq.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm"
            >
              <div className="flex flex-wrap justify-between gap-2">
                <span className="font-medium">{inq.inquiryType}</span>
                <span className="text-[var(--text-muted)]">{inq.status}</span>
              </div>
              <p className="mt-2 line-clamp-2 text-[var(--text-secondary)]">{inq.message}</p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                {inq.createdAt.toLocaleDateString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}