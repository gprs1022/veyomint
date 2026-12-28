import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PageBackdrop } from "@/components/layout/PageBackdrop";
import { SiteFooter } from "@/components/layout/SiteFooter";

export default function AcademyLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/70">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 text-xs sm:px-6 lg:px-8">
          <Link href="/academy" className="font-semibold text-[var(--accent-creative-ink)] hover:opacity-90">
            Veyomint Academy
          </Link>
          <nav aria-label="Academy portal navigation" className="flex flex-wrap items-center gap-4 sm:gap-5">
            <Link href="/academy#tracks" className="inline-flex min-h-6 items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              Learning tracks
            </Link>
            <Link href="/academy#tools" className="inline-flex min-h-6 items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              Tools
            </Link>
            <Link href="/academy#courses" className="inline-flex min-h-6 items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              Courses
            </Link>
            <Link href="/academy#instructor" className="inline-flex min-h-6 items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              Instructor
            </Link>
            <Link href="/academy#learning" className="inline-flex min-h-6 items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              How it works
            </Link>
            <Link href="/academy#faq" className="inline-flex min-h-6 items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              FAQ
            </Link>
            <Link
              href="/academy/dashboard"
              className="inline-flex min-h-9 items-center rounded-lg border border-[var(--border-medium)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
            >
              My Courses
            </Link>
          </nav>
        </div>
      </div>
      <div className="relative isolate flex-1">
        <PageBackdrop />
        {children}
      </div>
      <SiteFooter />
    </div>
  );
}
