import Link from "next/link";
import { redirect } from "next/navigation";
import { Download, ShieldCheck } from "lucide-react";
import { requireUser } from "@/lib/auth/guards";
import { getBuyerStoreLicenses, getBuyerStoreOrders } from "@/modules/store/store.repo";
import { formatMinorCurrency } from "@/modules/cms/cms.types";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ section?: string }> };

export default async function StoreAccountPage({ searchParams }: Props) {
  let session;
  try {
    session = await requireUser();
  } catch {
    redirect("/login?callbackUrl=/store/account");
  }

  const query = await searchParams;
  const section = query.section === "orders" ? "orders" : "downloads";

  const [licenses, orders] = await Promise.all([
    getBuyerStoreLicenses(session.user.email, session.user.id),
    getBuyerStoreOrders(session.user.email, session.user.id),
  ]);

  return (
    <div
      data-store-account=""
      className="mx-auto max-w-5xl overflow-x-hidden px-4 py-8 sm:px-6 sm:py-12"
    >
      <h1 className="text-2xl font-bold sm:text-3xl">Store purchases</h1>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        Orders and license-gated downloads for your Veyomint Store account.
      </p>

      {section === "orders" ? (
        <section id="store-orders" className="mt-8" aria-labelledby="store-orders-heading">
          <h2 id="store-orders-heading" className="text-lg font-bold">
            My orders
          </h2>
          {orders.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
              <p className="text-sm text-[var(--text-muted)]">No store checkout orders for this account yet.</p>
              <Link
                href="/store/shop"
                className="mt-4 inline-flex rounded-lg bg-[var(--accent-creative)] px-5 py-2.5 text-sm font-semibold text-[var(--text-inverse)]"
              >
                Browse store catalog
              </Link>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {orders.map((order) => (
                <li
                  key={order.id}
                  className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold text-[var(--accent-creative-ink)]">
                        {order.orderNumber}
                      </p>
                      <p className="mt-1 text-sm text-[var(--text-secondary)]">
                        {order.items.map((i) => i.titleSnapshot).join(", ") || "Store order"}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {order.status}
                        {order.paidAt
                          ? ` · Paid ${new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(order.paidAt)}`
                          : ""}
                      </p>
                    </div>
                    <p className="shrink-0 font-mono text-sm font-bold">
                      {formatMinorCurrency(order.totalAmountMinor, order.currency)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <section id="store-downloads" className="mt-8" aria-labelledby="store-downloads-heading">
          <h2 id="store-downloads-heading" className="text-lg font-bold">
            Downloads &amp; licenses
          </h2>
          {licenses.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
              <p className="text-sm text-[var(--text-muted)]">No purchased digital assets found for this account yet.</p>
              <Link
                href="/store/shop"
                className="mt-4 inline-flex rounded-lg bg-[var(--accent-creative)] px-5 py-2.5 text-sm font-semibold text-[var(--text-inverse)]"
              >
                Browse store catalog
              </Link>
            </div>
          ) : (
            <ul className="mt-4 space-y-4">
              {licenses.map((lic) => {
                const remaining = Math.max(0, lic.maxDownloads - lic.downloadCount);
                const active = !lic.isRevoked && lic.order.status === "PAID";
                return (
                  <li
                    key={lic.id}
                    className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="min-w-0">
                      <div className="flex max-w-full flex-wrap items-center gap-2 text-xs">
                        <span className="inline-flex max-w-full items-center gap-1 break-all rounded-full bg-[var(--accent-creative-bg)] px-2.5 py-0.5 font-semibold text-[var(--accent-creative-ink)]">
                          <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          {lic.licenseCode}
                        </span>
                        <span className="text-[var(--text-muted)]">Order {lic.order.orderNumber}</span>
                      </div>
                      <h3 className="mt-2 text-base font-bold">{lic.asset.title}</h3>
                      <p className="break-words text-xs text-[var(--text-muted)]">
                        {lic.asset.sku} • {lic.asset.formatLabel} •{" "}
                        {formatMinorCurrency(lic.order.totalAmountMinor, lic.order.currency)} • {remaining}/
                        {lic.maxDownloads} downloads left
                      </p>
                    </div>

                    {active && remaining > 0 ? (
                      <a
                        href={`/api/store/download/${lic.id}`}
                        className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] sm:w-auto"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        Download file
                      </a>
                    ) : (
                      <span className="rounded-lg border border-[var(--border-medium)] px-3 py-1.5 text-center text-xs text-[var(--text-muted)] sm:text-left">
                        {lic.isRevoked ? "License revoked" : "Quota reached"}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}