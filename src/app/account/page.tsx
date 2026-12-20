import Link from "next/link";
import { requireUser } from "@/lib/auth/guards";
import { CAPABILITY_LABELS } from "@/modules/account/capabilities.schema";
import { listUserCapabilities } from "@/modules/account/capabilities.repo";

export default async function AccountOverviewPage() {
  const session = await requireUser();
  const capabilities = await listUserCapabilities(session.user.id);
  const activeLabels = capabilities
    .filter((c) => c.status === "ACTIVE")
    .map((c) => CAPABILITY_LABELS[c.capability]);

  const isStaff = session.user.role === "SUPER_ADMIN" || session.user.role === "ACADEMY_ADMIN";

  return (
    <>
      <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Welcome back, {session.user.name.split(/\s+/)[0]}</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        {activeLabels.length > 0 ? activeLabels.join(" · ") : "Buyer"}
        {isStaff && (
          <>
            {" "}
            ·{" "}
            <span className="text-[var(--accent-tech-ink)]">
              {session.user.role === "SUPER_ADMIN" ? "Super Admin" : "Academy Admin"}
              {session.user.staffAcademy ? ` (${session.user.staffAcademy.name})` : ""}
            </span>
          </>
        )}
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <Link
          href="/store/shop"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4 hover:border-[var(--border-medium)]"
        >
          <span className="font-medium">Browse store</span>
          <span className="mt-1 block text-sm text-[var(--text-muted)]">Digital assets &amp; bundles</span>
        </Link>
        <Link
          href="/academy"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4 hover:border-[var(--border-medium)]"
        >
          <span className="font-medium">Explore academy</span>
          <span className="mt-1 block text-sm text-[var(--text-muted)]">Courses &amp; classes</span>
        </Link>
        <Link
          href="/account/profile"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4 hover:border-[var(--border-medium)]"
        >
          <span className="font-medium">My profile</span>
          <span className="mt-1 block text-sm text-[var(--text-muted)]">Contact details &amp; security</span>
        </Link>
        <Link
          href="/account/roles"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4 hover:border-[var(--border-medium)]"
        >
          <span className="font-medium">Manage roles</span>
          <span className="mt-1 block text-sm text-[var(--text-muted)]">Apply for seller, writer, or voice roles</span>
        </Link>
      </div>

      {isStaff && (
        <div className="mt-8 rounded-xl border border-[var(--border-creative)] bg-[var(--accent-tech-bg)] p-5">
          <p className="text-sm font-medium text-[var(--text-primary)]">Work dashboard</p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Open your staff tools or return here for personal downloads and courses.
          </p>
          <Link
            href={session.user.role === "SUPER_ADMIN" ? "/super-admin" : "/academy-admin"}
            className="mt-3 inline-flex rounded-lg bg-[var(--accent-tech)] px-4 py-2 text-sm font-semibold text-[var(--text-inverse)]"
          >
            Go to work dashboard
          </Link>
        </div>
      )}
    </>
  );
}