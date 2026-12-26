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
          <span className="font-semibold text-[var(--accent-creative-ink)]">Veyomint Academy Portal</span>
          <nav aria-label="Academy portal navigation" className="flex items-center gap-5">
            <Link href="/academy" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              All Courses
            </Link>
            <Link
              href="/academy/dashboard"
              className="font-medium text-[var(--accent-creative-ink)] hover:opacity-80"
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
