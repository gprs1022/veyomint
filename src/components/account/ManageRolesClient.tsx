"use client";

import Link from "next/link";
import { PlatformCapability, type CapabilityStatus, type UserRole } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CAPABILITY_LABELS } from "@/modules/account/capabilities.schema";

const APPLY_CAPS = [
  PlatformCapability.SELLER,
  PlatformCapability.SCRIPT_WRITER,
  PlatformCapability.VOICE_ARTIST,
] as const;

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

export function ManageRolesClient({
  userRole,
  capabilities,
}: {
  userRole: UserRole;
  capabilities: CapRow[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const byCap = new Map(capabilities.map((c) => [c.capability, c]));

  async function apply(cap: PlatformCapability) {
    setBusy(cap);
    setError(null);
    try {
      const res = await fetch("/api/account/capabilities/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ capability: cap, payload: { source: "manage_roles" } }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Could not submit application.");
        return;
      }
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs text-[var(--text-muted)]">
            <tr>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {(userRole === "SUPER_ADMIN" || userRole === "ACADEMY_ADMIN") && (
              <tr className="border-b border-[var(--border-subtle)]">
                <td className="px-4 py-3 font-medium">
                  {userRole === "SUPER_ADMIN" ? "Super Admin" : "Academy Admin"}
                </td>
                <td className="px-4 py-3 text-[var(--accent-creative-ink)]">Active (staff)</td>
                <td className="px-4 py-3">
                  <Link
                    href={userRole === "SUPER_ADMIN" ? "/super-admin" : "/academy-admin"}
                    className="text-[var(--accent-tech-ink)] hover:underline"
                  >
                    Open work dashboard
                  </Link>
                </td>
              </tr>
            )}
            {[PlatformCapability.BUYER, PlatformCapability.STUDENT, PlatformCapability.CLIENT].map((cap) => {
              const row = byCap.get(cap);
              const status = row?.status ?? "NOT_APPLIED";
              return (
                <tr key={cap} className="border-b border-[var(--border-subtle)]">
                  <td className="px-4 py-3">{CAPABILITY_LABELS[cap]}</td>
                  <td className="px-4 py-3">{row ? statusLabel(row.status) : "—"}</td>
                  <td className="px-4 py-3 text-[var(--text-muted)]">
                    {cap === PlatformCapability.BUYER && "Default at signup"}
                    {cap === PlatformCapability.STUDENT && (
                      <Link href="/account/profile" className="text-[var(--accent-tech-ink)] hover:underline">
                        Edit sign-in preference
                      </Link>
                    )}
                    {cap === PlatformCapability.CLIENT && "Active when you submit a project inquiry"}
                  </td>
                </tr>
              );
            })}
            {APPLY_CAPS.map((cap) => {
              const row = byCap.get(cap);
              const status = row?.status;
              return (
                <tr key={cap} className="border-b border-[var(--border-subtle)]">
                  <td className="px-4 py-3">{CAPABILITY_LABELS[cap]}</td>
                  <td className="px-4 py-3">
                    {status ? statusLabel(status) : "Not applied"}
                  </td>
                  <td className="px-4 py-3">
                    {status === "ACTIVE" ? (
                      <span className="text-[var(--text-muted)]">Dashboard coming soon</span>
                    ) : status === "PENDING" ? (
                      <span className="text-[var(--text-muted)]">Awaiting review</span>
                    ) : (
                      <button
                        type="button"
                        disabled={busy === cap}
                        onClick={() => void apply(cap)}
                        className="text-[var(--accent-tech-ink)] hover:underline disabled:opacity-50"
                      >
                        {busy === cap ? "Submitting…" : "Apply now"}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {userRole === "SUPER_ADMIN" && (
        <p className="text-sm text-[var(--text-muted)]">
          <Link href="/super-admin" className="font-medium text-[var(--accent-tech-ink)] hover:underline">
            Manage all users
          </Link>{" "}
          — search accounts, staff access, and capability approvals.
        </p>
      )}
    </div>
  );
}