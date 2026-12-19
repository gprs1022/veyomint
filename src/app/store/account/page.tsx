import Link from "next/link";
import { redirect } from "next/navigation";
import { Download, ShieldCheck } from "lucide-react";
import { requireUser } from "@/lib/auth/guards";
import { getBuyerStoreLicenses } from "@/modules/store/store.repo";
import { formatMinorCurrency } from "@/modules/cms/cms.types";

export const dynamic = "force-dynamic";

export default async function StoreAccountPage() {
  let session;
  try {
    session = await requireUser();
  } catch {
    redirect("/login?callbackUrl=/store/account");
  }

  const licenses = await getBuyerStoreLicenses(session.user.email, session.user.id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">My Downloads &amp; Licenses</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Signed in as <strong>{session.user.email}</strong>. Downloads are securely gated by your active license key.
          </p>
        </div>
        <Link
          href="/academy/dashboard"
          className="rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold hover:bg-[var(--bg-surface-hover)]"
        >
          My Academy Courses
        </Link>
      </div>

      {licenses.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
          <p className="text-sm text-[var(--text-muted)]">No purchased digital assets found for this account yet.</p>
          <Link href="/store/shop" className="mt-4 inline-flex rounded-lg bg-[var(--accent-creative)] px-5 py-2.5 text-sm font-semibold text-[var(--text-inverse)]">
            Browse Store Catalog
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {licenses.map((lic) => {
            const remaining = Math.max(0, lic.maxDownloads - lic.downloadCount);
            const active = !lic.isRevoked && lic.order.status === "PAID";
            return (
              <div key={lic.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-creative-bg)] px-2.5 py-0.5 font-semibold text-[var(--accent-creative-ink)]">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {lic.licenseCode}
                    </span>
                    <span className="text-[var(--text-muted)]">Order {lic.order.orderNumber}</span>
                  </div>
                  <h2 className="mt-2 text-base font-bold">{lic.asset.title}</h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    {lic.asset.sku} • {lic.asset.formatLabel} • {formatMinorCurrency(lic.order.totalAmountMinor, lic.order.currency)} • {remaining}/{lic.maxDownloads} downloads left
                  </p>
                </div>

                {active && remaining > 0 ? (
                  <a
                    href={`/api/store/download/${lic.id}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Download File
                  </a>
                ) : (
                  <span className="rounded-lg border border-[var(--border-medium)] px-3 py-1.5 text-xs text-[var(--text-muted)]">
                    {lic.isRevoked ? "License Revoked" : "Quota Reached"}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
