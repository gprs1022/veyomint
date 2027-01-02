import Link from "next/link";

export function AuthenticatedCompactFooter() {
  return (
    <footer className="mt-12 border-t border-[var(--border-subtle)] py-6 text-center text-xs text-[var(--text-muted)]">
      <p suppressHydrationWarning>© {new Date().getFullYear()} Veyomint</p>
      <p className="mt-1">
        <Link href="/privacy" className="hover:text-[var(--text-secondary)] hover:underline">
          Privacy
        </Link>
        {" · "}
        <Link href="/terms" className="hover:text-[var(--text-secondary)] hover:underline">
          Terms
        </Link>
      </p>
    </footer>
  );
}