import Link from "next/link";
import { requireUser } from "@/lib/auth/guards";

export default async function AccountSettingsPage() {
  await requireUser();

  return (
    <>
      <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Account settings</h1>
      <p className="mt-1 text-sm text-[var(--text-muted)]">Security and preferences.</p>
      <ul className="mt-8 space-y-4">
        <li className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="font-medium">Password &amp; sessions</p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">Update password on your profile page.</p>
          <Link href="/account/profile" className="mt-2 inline-block text-sm text-[var(--accent-tech-ink)] hover:underline">
            Go to profile &amp; security
          </Link>
        </li>
        <li className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 opacity-60">
          <p className="font-medium">Notifications</p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">Coming soon</p>
        </li>
        <li className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 opacity-60">
          <p className="font-medium">Privacy</p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">Coming soon</p>
        </li>
      </ul>
    </>
  );
}