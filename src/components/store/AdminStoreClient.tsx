"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { PublishStatus, StoreAssetCategory, StoreDiscountType } from "@prisma/client";
import { formatMinorCurrency } from "@/modules/cms/cms.types";
import { AdminImageUrlField } from "@/components/admin/AdminImageUrlField";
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

const EMPTY_ASSET_FORM = {
  slug: "",
  sku: "",
  title: "",
  category: StoreAssetCategory.PSD_BACKGROUND as StoreAssetCategory,
  shortDesc: "",
  descriptionMd: "",
  priceRupees: "499",
  compareAtRupees: "",
  formatLabel: "PSD (Adobe Photoshop)",
  thumbnailUrl: "",
  downloadUrlOrKey: "",
  featured: false,
  status: PublishStatus.DRAFT as PublishStatus,
};

export function AdminStoreClient({ initialData }: { initialData: AdminStoreData }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("assets");
  const [data, setData] = useState(initialData);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [assetForm, setAssetForm] = useState({ ...EMPTY_ASSET_FORM });

  const [couponForm, setCouponForm] = useState({
    code: "",
    description: "",
    discountType: StoreDiscountType.PERCENT as StoreDiscountType,
    discountValue: "20",
  });

  const [voiceForm, setVoiceForm] = useState({
    name: "",
    slug: "",
    gender: "Male",
    languages: "Hindi, English",
    styles: "Narration, Storytelling",
    ratePerMinInr: "500",
    goodFor: "",
    sampleAudioUrl: "",
  });

  const [writerForm, setWriterForm] = useState({
    name: "",
    slug: "",
    category: "Storytelling",
    ratePerScriptInr: "2500",
    wordCountLabel: "4000 Words",
    summary: "",
    highlights: "",
    couponTag: "",
  });

  async function refresh() {
    const res = await fetch("/api/admin/store");
    const json = await res.json();
    if (res.ok && json.ok) setData(json.data);
    router.refresh();
  }

  async function mutate(
    payload: Record<string, unknown>,
    successMsg: string,
    onSuccess?: () => void,
  ) {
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
        const details = Array.isArray(json?.error?.details)
          ? json.error.details
              .map((d: { path?: string; message?: string }) =>
                d.path ? `${d.path}: ${d.message}` : d.message,
              )
              .filter(Boolean)
              .join(" · ")
          : "";
        setErr(details || json?.error?.message || "Action failed.");
        return;
      }
      setMsg(successMsg);
      onSuccess?.();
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
          compareAtMinor: assetForm.compareAtRupees.trim()
            ? Math.round(Number(assetForm.compareAtRupees) * 100)
            : null,
          formatLabel: assetForm.formatLabel,
          thumbnailUrl: assetForm.thumbnailUrl,
          downloadUrlOrKey: assetForm.downloadUrlOrKey || null,
          featured: assetForm.featured,
          status: assetForm.status,
        },
      },
      assetForm.status === PublishStatus.PUBLISHED ? "Store asset published." : "Store asset saved as draft.",
      () => setAssetForm({ ...EMPTY_ASSET_FORM }),
    );
  }

  async function handleCreateCoupon(e: React.FormEvent) {
    e.preventDefault();
    const rawValue = Number(couponForm.discountValue || "1");
    const discountValue =
      couponForm.discountType === StoreDiscountType.FIXED_MINOR
        ? Math.max(100, Math.round(rawValue * 100))
        : Math.max(1, Math.min(100, Math.round(rawValue)));
    await mutate(
      {
        action: "CREATE_COUPON",
        data: {
          code: couponForm.code,
          description: couponForm.description,
          discountType: couponForm.discountType,
          discountValue,
          isActive: true,
        },
      },
      "Coupon created.",
    );
  }

  async function handleCreateVoiceArtist(e: React.FormEvent) {
    e.preventDefault();
    const languages = voiceForm.languages.split(",").map((s) => s.trim()).filter(Boolean);
    const styles = voiceForm.styles.split(",").map((s) => s.trim()).filter(Boolean);
    await mutate(
      {
        action: "CREATE_VOICE_ARTIST",
        data: {
          name: voiceForm.name,
          slug: voiceForm.slug,
          gender: voiceForm.gender,
          languages,
          styles,
          ratePerMinMinor: Math.max(100, Math.round(Number(voiceForm.ratePerMinInr || "0") * 100)),
          goodFor: voiceForm.goodFor,
          sampleAudioUrl: voiceForm.sampleAudioUrl || null,
          isActive: true,
        },
      },
      "Voice artist added.",
    );
    setVoiceForm({
      name: "",
      slug: "",
      gender: "Male",
      languages: "Hindi, English",
      styles: "Narration, Storytelling",
      ratePerMinInr: "500",
      goodFor: "",
      sampleAudioUrl: "",
    });
  }

  async function handleCreateScriptWriter(e: React.FormEvent) {
    e.preventDefault();
    const highlights = writerForm.highlights.split(",").map((s) => s.trim()).filter(Boolean);
    await mutate(
      {
        action: "CREATE_SCRIPT_WRITER",
        data: {
          name: writerForm.name,
          slug: writerForm.slug,
          category: writerForm.category,
          ratePerScriptMinor: Math.max(100, Math.round(Number(writerForm.ratePerScriptInr || "0") * 100)),
          wordCountLabel: writerForm.wordCountLabel,
          summary: writerForm.summary,
          highlights,
          samplePages: [],
          couponTag: writerForm.couponTag || null,
          isActive: true,
        },
      },
      "Script writer added.",
    );
    setWriterForm({
      name: "",
      slug: "",
      category: "Storytelling",
      ratePerScriptInr: "2500",
      wordCountLabel: "4000 Words",
      summary: "",
      highlights: "",
      couponTag: "",
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Creative Store Manager</h1>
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
            <AdminImageUrlField
              id="store-asset-thumbnail"
              label="Thumbnail"
              folder="products"
              value={assetForm.thumbnailUrl}
              onChange={(thumbnailUrl) => setAssetForm((p) => ({ ...p, thumbnailUrl }))}
              compactPreview
              onUploadMessage={setMsg}
              onUploadError={setErr}
            />
            <input placeholder="Protected Download URL (ZIP / Drive)" value={assetForm.downloadUrlOrKey} onChange={(e) => setAssetForm((p) => ({ ...p, downloadUrlOrKey: e.target.value }))} className={INPUT} />
            <input required placeholder="Short description" value={assetForm.shortDesc} onChange={(e) => setAssetForm((p) => ({ ...p, shortDesc: e.target.value }))} className={INPUT} />
            <textarea required rows={3} placeholder="Markdown details..." value={assetForm.descriptionMd} onChange={(e) => setAssetForm((p) => ({ ...p, descriptionMd: e.target.value }))} className={INPUT} />
            <select
              value={assetForm.status}
              onChange={(e) => setAssetForm((p) => ({ ...p, status: e.target.value as PublishStatus }))}
              className={INPUT}
              aria-label="Publish status"
            >
              <option value={PublishStatus.DRAFT}>Draft</option>
              <option value={PublishStatus.PUBLISHED}>Published</option>
            </select>
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={assetForm.featured}
                onChange={(e) => setAssetForm((p) => ({ ...p, featured: e.target.checked }))}
              />
              Featured in store catalog
            </label>
            <button type="submit" disabled={busy} className="w-full rounded-lg bg-[var(--accent-creative)] py-2 text-xs font-semibold text-[var(--text-inverse)]">
              {busy ? "Saving..." : assetForm.status === PublishStatus.PUBLISHED ? "Publish asset" : "Save draft"}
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
              <select id="coupon-discount-type" name="discountType" value={couponForm.discountType} onChange={(e) => setCouponForm((p) => ({ ...p, discountType: e.target.value as StoreDiscountType }))} className={INPUT}>
                <option value="PERCENT">Percent (%)</option>
                <option value="FIXED_MINOR">Fixed (INR)</option>
              </select>
              <input id="coupon-discount-value" name="discountValue" required type="number" min={1} placeholder={couponForm.discountType === "PERCENT" ? "Percent (%)" : "Amount (INR)"} value={couponForm.discountValue} onChange={(e) => setCouponForm((p) => ({ ...p, discountValue: e.target.value }))} className={INPUT} />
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
        <div className="grid gap-6 lg:grid-cols-5">
          <form onSubmit={handleCreateVoiceArtist} className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-2">
            <h2 className="text-sm font-bold">Add Voice Artist</h2>
            <div>
              <label htmlFor="voice-name" className="text-[11px] font-medium text-[var(--text-secondary)]">Artist Name</label>
              <input id="voice-name" name="name" required placeholder="e.g. Aarav Verma" value={voiceForm.name} onChange={(e) => setVoiceForm((p) => ({ ...p, name: e.target.value }))} className={INPUT} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="voice-slug" className="text-[11px] font-medium text-[var(--text-secondary)]">Slug</label>
                <input id="voice-slug" name="slug" required pattern="[a-z0-9-]+" placeholder="aarav-verma" value={voiceForm.slug} onChange={(e) => setVoiceForm((p) => ({ ...p, slug: e.target.value.toLowerCase() }))} className={INPUT} />
              </div>
              <div>
                <label htmlFor="voice-gender" className="text-[11px] font-medium text-[var(--text-secondary)]">Gender</label>
                <select id="voice-gender" name="gender" value={voiceForm.gender} onChange={(e) => setVoiceForm((p) => ({ ...p, gender: e.target.value }))} className={INPUT}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Non-binary">Non-binary</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="voice-languages" className="text-[11px] font-medium text-[var(--text-secondary)]">Languages (comma-sep)</label>
                <input id="voice-languages" name="languages" placeholder="Hindi, English" value={voiceForm.languages} onChange={(e) => setVoiceForm((p) => ({ ...p, languages: e.target.value }))} className={INPUT} />
              </div>
              <div>
                <label htmlFor="voice-rate" className="text-[11px] font-medium text-[var(--text-secondary)]">Rate / min (INR)</label>
                <input id="voice-rate" name="ratePerMinInr" required type="number" min={1} value={voiceForm.ratePerMinInr} onChange={(e) => setVoiceForm((p) => ({ ...p, ratePerMinInr: e.target.value }))} className={INPUT} />
              </div>
            </div>
            <div>
              <label htmlFor="voice-styles" className="text-[11px] font-medium text-[var(--text-secondary)]">Styles (comma-sep)</label>
              <input id="voice-styles" name="styles" placeholder="Narration, Horror, Ads" value={voiceForm.styles} onChange={(e) => setVoiceForm((p) => ({ ...p, styles: e.target.value }))} className={INPUT} />
            </div>
            <div>
              <label htmlFor="voice-sample" className="text-[11px] font-medium text-[var(--text-secondary)]">Sample Audio URL (optional)</label>
              <input id="voice-sample" name="sampleAudioUrl" type="url" placeholder="https://..." value={voiceForm.sampleAudioUrl} onChange={(e) => setVoiceForm((p) => ({ ...p, sampleAudioUrl: e.target.value }))} className={INPUT} />
            </div>
            <div>
              <label htmlFor="voice-good-for" className="text-[11px] font-medium text-[var(--text-secondary)]">Best For</label>
              <input id="voice-good-for" name="goodFor" placeholder="Documentaries, YouTube stories" value={voiceForm.goodFor} onChange={(e) => setVoiceForm((p) => ({ ...p, goodFor: e.target.value }))} className={INPUT} />
            </div>
            <button type="submit" disabled={busy} className="w-full rounded-lg bg-[var(--accent-creative)] py-2 text-xs font-semibold text-[var(--text-inverse)]">
              {busy ? "Saving..." : "Add Voice Artist"}
            </button>
          </form>

          <div className="space-y-2.5 lg:col-span-3">
            {data.voiceArtists.length === 0 ? (
              <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-xs text-[var(--text-muted)]">No voice artists yet.</p>
            ) : (
              data.voiceArtists.map((artist) => (
                <div key={artist.id} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
                  <div>
                    <p className="font-bold">{artist.name}</p>
                    <p className="text-[var(--text-muted)]">
                      {artist.gender} • {formatMinorCurrency(artist.ratePerMinMinor, artist.currency)}/min • {artist.isActive ? "Active" : "Inactive"}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void mutate({ action: "DELETE_VOICE_ARTIST", id: artist.id }, "Voice artist deleted.")}
                    className="rounded border border-red-500/30 px-2.5 py-1 text-[11px] text-red-500 hover:bg-red-500/10"
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "writers" && (
        <div className="grid gap-6 lg:grid-cols-5">
          <form onSubmit={handleCreateScriptWriter} className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-2">
            <h2 className="text-sm font-bold">Add Script Writer</h2>
            <div>
              <label htmlFor="writer-name" className="text-[11px] font-medium text-[var(--text-secondary)]">Writer Name</label>
              <input id="writer-name" name="name" required placeholder="e.g. Meera Joshi" value={writerForm.name} onChange={(e) => setWriterForm((p) => ({ ...p, name: e.target.value }))} className={INPUT} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="writer-slug" className="text-[11px] font-medium text-[var(--text-secondary)]">Slug</label>
                <input id="writer-slug" name="slug" required pattern="[a-z0-9-]+" placeholder="meera-joshi" value={writerForm.slug} onChange={(e) => setWriterForm((p) => ({ ...p, slug: e.target.value.toLowerCase() }))} className={INPUT} />
              </div>
              <div>
                <label htmlFor="writer-category" className="text-[11px] font-medium text-[var(--text-secondary)]">Category</label>
                <input id="writer-category" name="category" required placeholder="Storytelling / Horror" value={writerForm.category} onChange={(e) => setWriterForm((p) => ({ ...p, category: e.target.value }))} className={INPUT} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="writer-rate" className="text-[11px] font-medium text-[var(--text-secondary)]">Rate / script (INR)</label>
                <input id="writer-rate" name="ratePerScriptInr" required type="number" min={1} value={writerForm.ratePerScriptInr} onChange={(e) => setWriterForm((p) => ({ ...p, ratePerScriptInr: e.target.value }))} className={INPUT} />
              </div>
              <div>
                <label htmlFor="writer-words" className="text-[11px] font-medium text-[var(--text-secondary)]">Word Count</label>
                <input id="writer-words" name="wordCountLabel" placeholder="4000 Words" value={writerForm.wordCountLabel} onChange={(e) => setWriterForm((p) => ({ ...p, wordCountLabel: e.target.value }))} className={INPUT} />
              </div>
            </div>
            <div>
              <label htmlFor="writer-summary" className="text-[11px] font-medium text-[var(--text-secondary)]">Summary</label>
              <textarea id="writer-summary" name="summary" required rows={3} placeholder="Niche, experience, and tone..." value={writerForm.summary} onChange={(e) => setWriterForm((p) => ({ ...p, summary: e.target.value }))} className={INPUT} />
            </div>
            <div>
              <label htmlFor="writer-highlights" className="text-[11px] font-medium text-[var(--text-secondary)]">Highlights (comma-sep)</label>
              <input id="writer-highlights" name="highlights" placeholder="Retention hooks, Dialogues" value={writerForm.highlights} onChange={(e) => setWriterForm((p) => ({ ...p, highlights: e.target.value }))} className={INPUT} />
            </div>
            <div>
              <label htmlFor="writer-coupon" className="text-[11px] font-medium text-[var(--text-secondary)]">Coupon Tag (optional)</label>
              <input id="writer-coupon" name="couponTag" placeholder="LAUNCH20" value={writerForm.couponTag} onChange={(e) => setWriterForm((p) => ({ ...p, couponTag: e.target.value }))} className={INPUT} />
            </div>
            <button type="submit" disabled={busy} className="w-full rounded-lg bg-[var(--accent-creative)] py-2 text-xs font-semibold text-[var(--text-inverse)]">
              {busy ? "Saving..." : "Add Script Writer"}
            </button>
          </form>

          <div className="space-y-2.5 lg:col-span-3">
            {data.scriptWriters.length === 0 ? (
              <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-xs text-[var(--text-muted)]">No script writers yet.</p>
            ) : (
              data.scriptWriters.map((writer) => (
                <div key={writer.id} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
                  <div>
                    <p className="font-bold">{writer.name}</p>
                    <p className="text-[var(--text-muted)]">
                      {writer.category} • {formatMinorCurrency(writer.ratePerScriptMinor, "INR")}/script • {writer.isActive ? "Active" : "Inactive"}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void mutate({ action: "DELETE_SCRIPT_WRITER", id: writer.id }, "Script writer deleted.")}
                    className="rounded border border-red-500/30 px-2.5 py-1 text-[11px] text-red-500 hover:bg-red-500/10"
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
