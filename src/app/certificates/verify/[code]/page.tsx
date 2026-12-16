import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Award, CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return {
    title: `Certificate ${code} — Veyomint`,
    description: "Official Veyomint Academy certificate verification record.",
    robots: NOINDEX_ROBOTS,
  };
}

export default async function CertificateVerifyPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const cert = await prisma.certificate.findUnique({
    where: { certificateCode: code },
    select: {
      certificateCode: true,
      recipientName: true,
      courseTitle: true,
      academyName: true,
      issuedAt: true,
      batch: { select: { name: true } },
    },
  });

  if (!cert) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-3xl border-2 border-[var(--border-creative)] bg-[var(--bg-surface)] p-8 text-center shadow-xl sm:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-creative-bg)] text-[var(--accent-creative-ink)]">
          <Award className="h-8 w-8" aria-hidden="true" />
        </div>
        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-creative-bg)] px-3 py-1 text-xs font-bold text-[var(--accent-creative-ink)]">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          Verified Completion Certificate
        </div>

        <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
          {cert.academyName}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          {cert.recipientName}
        </h1>
        <p className="mt-3 text-sm text-[var(--text-secondary)]">
          has successfully completed the course requirements for
        </p>
        <p className="mt-2 text-xl font-bold text-[var(--accent-tech-ink)]">
          {cert.courseTitle}
        </p>
        {cert.batch?.name && (
          <p className="mt-1 text-xs text-[var(--text-muted)]">Cohort: {cert.batch.name}</p>
        )}

        <div className="mt-8 grid gap-4 border-t border-[var(--border-subtle)] pt-6 text-xs sm:grid-cols-2">
          <div>
            <p className="text-[var(--text-muted)]">Certificate ID</p>
            <p className="mt-0.5 font-[var(--font-jetbrains-mono)] font-bold text-[var(--text-primary)]">
              {cert.certificateCode}
            </p>
          </div>
          <div>
            <p className="text-[var(--text-muted)]">Issued Date</p>
            <p className="mt-0.5 font-semibold text-[var(--text-primary)]">
              {new Intl.DateTimeFormat("en-IN", { dateStyle: "long" }).format(cert.issuedAt)}
            </p>
          </div>
        </div>

        <div className="mt-8">
          <Link
            href="/academy"
            className="text-xs font-semibold text-[var(--accent-tech-ink)] hover:underline"
          >
            Explore Veyomint Academy →
          </Link>
        </div>
      </div>
    </main>
  );
}
