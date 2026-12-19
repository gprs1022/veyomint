"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { StoreAssetCategory, StoreDiscountType } from "@prisma/client";
import { formatMinorCurrency } from "@/modules/cms/cms.types";
import { STORE_CATEGORY_LABELS } from "@/modules/store/store.schema";

type Tab = "assets" | "coupons" | "licenses" | "voice" | "writers";

interface AdminStoreData {
  metrics: { assetCount: number; orderCount: number; revenueMinor: number; licenseCount: number };
  assets: Array<{ id: string; sku: string; slug: string; title: string; category: StoreAssetCategory; priceMinor: number; currency: string; status: string }>;
  coupons: Array<{ id: string; code: string; discountType: StoreDiscountType; discountValue: number; usedCount: number; isActive: boolean }>;
  licenses: Array<{ id: string; licenseCode: string; buyerName: string; buyerEmail: string; downloadCount: number; maxDownloads: number; isRevoked: boolean; asset: { title: string; sku: string } }>;
  voiceArtists: Array<{ id: string; name: string; gender: string; ratePerMinMinor: number; currency: string; isActive: boolean }>;
  scriptWriters: Array<{ id: string; name: string; category: string; ratePerScriptMinor: number; isActive: boolean }>;
}

const INPUT = "mt-1 block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3 py-2 text-xs";

export function AdminStoreClient({ initialData }: { initialData: AdminStoreData }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("assets");
  const [data, setData] = useState(initialData);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [assetForm, setAssetForm] = useState({
    slug: "",
    sku: "",
    title: "",
    category: StoreAssetCategory.PSD_BACKGROUND as StoreAssetCategory,
    shortDesc: "",
    descriptionMd: "",
    priceRupees: "499",
    compareAtRupees: "999",
    formatLabel: "PSD (Adobe Photoshop)",
    thumbnailUrl: "/banner.png",
    downloadUrlOrKey: "",
    featured: true,
  });

  const [couponForm, setCouponForm] = useState({
    code: "",
    description: "",
    discountType: StoreDiscountType.PERCENT as StoreDiscountType,
    discountValue: "20",
  });

  async function refresh() {
    const res = await fetch("/api/admin/store");
    const json = await res.json();
    if (res.ok && json.ok) setData(json.data);
    router.refresh();
  }

  async function mutate(payload: Record<string, unknown>, successMsg: string) {
    setBusy(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch("/api/admin/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setErr(json?.error?.message ?? "Action failed.");
        return;
      }
      setMsg(successMsg);
      await refresh();
    } catch {
      setErr("Network error.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateAsset(e: React.FormEvent) {
    e.preventDefault();
    await mutate(
      {
        action: "CREATE_ASSET",
        data: {
          slug: assetForm.slug,
          sku: assetForm.sku,
          title: assetForm.title,
          category: assetForm.category,
          shortDesc: assetForm.shortDesc,
          descriptionMd: assetForm.descriptionMd,
          priceMinor: Math.max(100, Math.round(Number(assetForm.priceRupees || "0") * 100)),
          compareAtMinor: assetForm.compareAtRupees ? Math.round(Number(assetForm.compareAtRupees) * 100) : null,
          formatLabel: assetForm.formatLabel,
          thumbnailUrl: assetForm.thumbnailUrl,
          downloadUrlOrKey: assetForm.downloadUrlOrKey || null,
          featured: assetForm.featured,
          status: "PUBLISHED",
        },
      },
      "Store asset published.",
    );
  }

  async function handleCreateCoupon(e: React.FormEvent) {
    e.preventDefault();
    await mutate(
      {
        action: "CREATE_COUPON",
        data: {
          code: couponForm.code,
          description: couponForm.description,
          discountType: couponForm.discountType,
          discountValue: Math.max(1, Math.round(Number(couponForm.discountValue || "1"))),
          isActive: true,
        },
      },
      "Coupon created.",
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Store Manager (`store.veyomint.com`)</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">Manage digital assets, promo coupons, license keys, voice artists, and script writers.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Digital Assets</p>
          <p className="mt-1 font-mono text-2xl font-bold">{data.metrics.assetCount}</p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Paid Orders</p>
          <p className="mt-1 font-mono text-2xl font-bold">{data.metrics.orderCount}</p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Store Revenue</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[var(--accent-creative-ink)]">{formatMinorCurrency(data.metrics.revenueMinor, "INR")}</p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Issued Licenses</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[var(--accent-tech-ink)]">{data.metrics.licenseCount}</p>
        </div>
      </div>

      {msg && <div role="status" className="rounded-lg border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] px-4 py-2 text-xs text-[var(--accent-creative-ink)]">{msg}</div>}
      {err && <div role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs">{err}</div>}

      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3 text-xs font-semibold">
        {(
          [
            ["assets", `Assets (${data.assets.length})`],
            ["coupons", `Coupons (${data.coupons.length})`],
            ["licenses", `Licenses (${data.licenses.length})`],
            ["voice", `Voice Artists (${data.voiceArtists.length})`],
            ["writers", `Script Writers (${data.scriptWriters.length})`],
          ] as Array<[Tab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-lg px-3.5 py-2 ${tab === id ? "bg-[var(--accent-creative)] text-[var(--text-inverse)]" : "border border-[var(--border-subtle)] text-[var(--text-secondary)]"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "assets" && (
        <div className="grid gap-6 lg:grid-cols-5">
          <form onSubmit={handleCreateAsset} className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-2">
            <h2 className="text-sm font-bold">Add Digital Asset</h2>
            <input required placeholder="Title" value={assetForm.title} onChange={(e) => setAssetForm((p) => ({ ...p, title: e.target.value }))} className={INPUT} />
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="slug-example" value={assetForm.slug} onChange={(e) => setAssetForm((p) => ({ ...p, slug: e.target.value }))} className={INPUT} />
              <input required placeholder="SKU (VEY-BG01)" value={assetForm.sku} onChange={(e) => setAssetForm((p) => ({ ...p, sku: e.target.value.toUpperCase() }))} className={INPUT} />
            </div>
            <select value={assetForm.category} onChange={(e) => setAssetForm((p) => ({ ...p, category: e.target.value as StoreAssetCategory }))} className={INPUT}>
              {Object.entries(STORE_CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input required type="number" min={1} placeholder="Price (INR)" value={assetForm.priceRupees} onChange={(e) => setAssetForm((p) => ({ ...p, priceRupees: e.target.value }))} className={INPUT} />
              <input type="number" min={1} placeholder="Compare At (INR)" value={assetForm.compareAtRupees} onChange={(e) => setAssetForm((p) => ({ ...p, compareAtRupees: e.target.value }))} className={INPUT} />
            </div>
            <input required placeholder="Format (PSD / FLA)" value={assetForm.formatLabel} onChange={(e) => setAssetForm((p) => ({ ...p, formatLabel: e.target.value }))} className={INPUT} />
            <input required placeholder="Thumbnail URL" value={assetForm.thumbnailUrl} onChange={(e) => setAssetForm((p) => ({ ...p, thumbnailUrl: e.target.value }))} className={INPUT} />
            <input placeholder="Protected Download URL (ZIP / Drive)" value={assetForm.downloadUrlOrKey} onChange={(e) => setAssetForm((p) => ({ ...p, downloadUrlOrKey: e.target.value }))} className={INPUT} />
            <input required placeholder="Short description" value={assetForm.shortDesc} onChange={(e) => setAssetForm((p) => ({ ...p, shortDesc: e.target.value }))} className={INPUT} />
            <textarea required rows={3} placeholder="Markdown details..." value={assetForm.descriptionMd} onChange={(e) => setAssetForm((p) => ({ ...p, descriptionMd: e.target.value }))} className={INPUT} />
            <button type="submit" disabled={busy} className="w-full rounded-lg bg-[var(--accent-creative)] py-2 text-xs font-semibold text-[var(--text-inverse)]">
              {busy ? "Saving..." : "Publish Asset"}
            </button>
          </form>

          <div className="space-y-2.5 lg:col-span-3">
            {data.assets.length === 0 ? (
              <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-xs text-[var(--text-muted)]">No assets yet.</p>
            ) : (
              data.assets.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
                  <div>
                    <p className="font-bold">{a.title}</p>
                    <p className="text-[var(--text-muted)]">{a.sku} • {STORE_CATEGORY_LABELS[a.category]} • {formatMinorCurrency(a.priceMinor, a.currency)}</p>
                  </div>
                  <button type="button" onClick={() => void mutate({ action: "DELETE_ASSET", id: a.id }, "Asset deleted.")} className="rounded border border-red-500/30 px-2.5 py-1 text-[11px] text-red-500 hover:bg-red-500/10">
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "coupons" && (
        <div className="grid gap-6 lg:grid-cols-5">
          <form onSubmit={handleCreateCoupon} className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-2">
            <h2 className="text-sm font-bold">Create Promo Coupon</h2>
            <input required placeholder="CODE (e.g. LAUNCH20)" value={couponForm.code} onChange={(e) => setCouponForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))} className={INPUT} />
            <input placeholder="Banner description" value={couponForm.description} onChange={(e) => setCouponForm((p) => ({ ...p, description: e.target.value }))} className={INPUT} />
            <div className="grid grid-cols-2 gap-2">
              <select value={couponForm.discountType} onChange={(e) => setCouponForm((p) => ({ ...p, discountType: e.target.value as StoreDiscountType }))} className={INPUT}>
                <option value="PERCENT">Percent (%)</option>
                <option value="FIXED_MINOR">Fixed (paise)</option>
              </select>
              <input required type="number" min={1} placeholder="Value" value={couponForm.discountValue} onChange={(e) => setCouponForm((p) => ({ ...p, discountValue: e.target.value }))} className={INPUT} />
            </div>
            <button type="submit" disabled={busy} className="w-full rounded-lg bg-[var(--accent-creative)] py-2 text-xs font-semibold text-[var(--text-inverse)]">Create Coupon</button>
          </form>

          <div className="space-y-2.5 lg:col-span-3">
            {data.coupons.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
                <div>
                  <p className="font-mono font-bold">{c.code}</p>
                  <p className="text-[var(--text-muted)]">{c.discountType === "PERCENT" ? `${c.discountValue}% off` : formatMinorCurrency(c.discountValue, "INR")} • Used {c.usedCount}×</p>
                </div>
                <button type="button" onClick={() => void mutate({ action: "TOGGLE_COUPON", id: c.id, isActive: !c.isActive }, "Coupon updated.")} className="rounded border border-[var(--border-medium)] px-2.5 py-1 text-[11px]">
                  {c.isActive ? "Disable" : "Enable"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "licenses" && (
        <div className="space-y-2.5">
          {data.licenses.length === 0 ? (
            <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-xs text-[var(--text-muted)]">No licenses issued yet.</p>
          ) : (
            data.licenses.map((lic) => (
              <div key={lic.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
                <div>
                  <p className="font-mono font-bold text-[var(--accent-tech-ink)]">{lic.licenseCode}</p>
                  <p className="text-[var(--text-muted)]">{lic.buyerName} ({lic.buyerEmail}) • {lic.asset.title} • {lic.downloadCount}/{lic.maxDownloads} downloads</p>
                </div>
                <button type="button" onClick={() => void mutate({ action: "TOGGLE_LICENSE", id: lic.id, isRevoked: !lic.isRevoked }, "License status updated.")} className="rounded border border-[var(--border-medium)] px-3 py-1 text-[11px]">
                  {lic.isRevoked ? "Restore" : "Revoke"}
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "voice" && (
        <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-xs text-[var(--text-muted)]">
          Voice artists API is live at <code>POST /api/admin/store</code> (<code>CREATE_VOICE_ARTIST</code>). Active artists: {data.voiceArtists.length}.
        </p>
      )}

      {tab === "writers" && (
        <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-xs text-[var(--text-muted)]">
          Script writers API is live at <code>POST /api/admin/store</code> (<code>CREATE_SCRIPT_WRITER</code>). Active writers: {data.scriptWriters.length}.
        </p>
      )}
    </div>
  );
}
