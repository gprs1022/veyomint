"use client";

import Link from "next/link";
import { PlatformCapability, type CapabilityStatus, type UserRole } from "@prisma/client";
import {
  ACCOUNT_APPLICATION_STATUS_LEAD,
  SUPER_ADMIN_USER_ACCESS_LABEL,
  SUPER_ADMIN_USER_ACCESS_PATH,
} from "@/modules/account/account-hub.copy";
import { PARTNER_APPLY_PATHS } from "@/modules/account/account-marketplace-visibility";
import { CAPABILITY_LABELS, SIGNUP_APPLY_CAPABILITIES } from "@/modules/account/capabilities.schema";

type CapRow = { capability: PlatformCapability; status: CapabilityStatus };

function statusLabel(status: CapabilityStatus) {
  switch (status) {
    case "ACTIVE":
      return "Active";
    case "PENDING":
      return "Pending approval";
    case "REJECTED":
      return "Rejected";
    case "REVOKED":
      return "Revoked";
    default:
      return status;
  }
}

function StaffWorkAccessCard({ userRole }: { userRole: UserRole }) {
  if (userRole !== "SUPER_ADMIN" && userRole !== "ACADEMY_ADMIN") return null;

  const isSuper = userRole === "SUPER_ADMIN";
  return (
    <section
      aria-labelledby="account-work-access-heading"
      className="rounded-xl border border-[color-mix(in_srgb,var(--accent-creative)_35%,var(--border-subtle))] bg-[var(--accent-creative-bg)] p-4"
    >
      <h2 id="account-work-access-heading" className="text-sm font-semibold text-[var(--text-primary)]">
        Work access
      </h2>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        {isSuper ? "Super Admin" : "Academy Admin"} — staff tools are separate from marketplace programs below.
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        <Link
          href={isSuper ? "/super-admin" : "/academy-admin"}
          className="inline-flex min-h-9 items-center rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)]"
        >
          Open work dashboard
        </Link>
        {isSuper ? (
          <Link
            href={SUPER_ADMIN_USER_ACCESS_PATH}
            className="inline-flex min-h-9 items-center rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--text-primary)]"
          >
            {SUPER_ADMIN_USER_ACCESS_LABEL}
          </Link>
        ) : null}
      </div>
    </section>
  );
}

function submittedNoticeMessage(submitted: string): string | null {
  const key = submitted.trim().toLowerCase();
  if (key === "voice" || key === "voice_artist") {
    return "Your voice artist application was received. Status updates appear below when review starts.";
  }
  if (key === "writer" || key === "script_writer") {
    return "Your script writer application was received. Status updates appear below when review starts.";
  }
  if (key === "seller" || key === "creator") {
    return "Your creator application was received. Status updates appear below when review starts.";
  }
  return null;
}

export function ManageRolesClient({
  userRole,
  capabilities,
  variant = "partner-only",
  submittedNotice = null,
}: {
  userRole: UserRole;
  capabilities: CapRow[];
  variant?: "partner-only";
  submittedNotice?: string | null;
}) {
  void variant;

  const byCap = new Map(capabilities.map((c) => [c.capability, c]));
  const notice = submittedNotice ? submittedNoticeMessage(submittedNotice) : null;

  return (
    <div className="space-y-6">
      <p className="text-sm text-[var(--text-secondary)]">{ACCOUNT_APPLICATION_STATUS_LEAD}</p>

      {notice ? (
        <p role="status" className="rounded-lg border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] px-4 py-3 text-sm text-[var(--text-primary)]">
          {notice}
        </p>
      ) : null}

      <StaffWorkAccessCard userRole={userRole} />

      <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)]">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Partner program application status</caption>
          <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs text-[var(--text-muted)]">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">
                Program
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Status
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Next step
              </th>
            </tr>
          </thead>
          <tbody>
            {SIGNUP_APPLY_CAPABILITIES.map((cap) => {
              const row = byCap.get(cap);
              const status = row?.status;
              const applyHref = PARTNER_APPLY_PATHS[cap];
              return (
                <tr key={cap} className="border-b border-[var(--border-subtle)]">
                  <td className="px-4 py-3">{CAPABILITY_LABELS[cap]}</td>
                  <td className="px-4 py-3">{status ? statusLabel(status) : "Not applied"}</td>
                  <td className="px-4 py-3">
                    {status === "ACTIVE" ? (
                      <span className="text-[var(--text-muted)]">Approved — partner desk coming soon</span>
                    ) : status === "PENDING" ? (
                      <span className="text-[var(--text-muted)]">Awaiting team review</span>
                    ) : (
                      <Link
                        href={applyHref}
                        className="font-medium text-[var(--accent-tech-ink)] hover:underline"
                      >
                        Apply on Creative Store
                      </Link>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-sm text-[var(--text-muted)]">
        Shopping and courses use your account automatically — no application needed. Student preferences live under{" "}
        <Link href="/account/profile" className="text-[var(--accent-tech-ink)] hover:underline">
          My profile
        </Link>
        .
      </p>

      {userRole === "SUPER_ADMIN" ? (
        <p className="text-sm text-[var(--text-muted)]">
          To approve or revoke another person&apos;s programs, use{" "}
          <Link href={SUPER_ADMIN_USER_ACCESS_PATH} className="font-medium text-[var(--accent-tech-ink)] hover:underline">
            {SUPER_ADMIN_USER_ACCESS_LABEL}
          </Link>{" "}
          in the Super Admin portal — not this page.
        </p>
      ) : null}
    </div>
  );
}