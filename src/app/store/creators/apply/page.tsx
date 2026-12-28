import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Join as a verified creator",
};

export default function CreatorsApplyHubPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Join our creator roster</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        Apply with a profile photo. After studio review, we publish your card on{" "}
        <Link href="/store/creators" className="text-[var(--accent-creative-ink)] underline">
          Verified creators
        </Link>
        . Personal phone and email stay private on the public site.
      </p>
      <ul className="mt-8 space-y-3">
        <li>
          <Link
            href="/store/voice-artists/apply"
            className="flex min-h-11 items-center justify-center rounded-xl border border-[var(--border-medium)] bg-[var(--bg-surface)] px-4 text-sm font-semibold hover:border-[var(--accent-creative)]"
          >
            Voice-over artist
          </Link>
        </li>
        <li>
          <Link
            href="/store/script-writers/apply"
            className="flex min-h-11 items-center justify-center rounded-xl border border-[var(--border-medium)] bg-[var(--bg-surface)] px-4 text-sm font-semibold hover:border-[var(--accent-creative)]"
          >
            Script writer
          </Link>
        </li>
      </ul>
    </div>
  );
}