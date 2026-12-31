"use client";

import { PublishStatus } from "@prisma/client";
import React, { useState } from "react";
import { AdminImageUrlField } from "@/components/admin/AdminImageUrlField";
import {
  marketingTrustSchema,
  type MarketingClientLogo,
  type MarketingMetric,
  type MarketingTestimonial,
  type MarketingTrustData,
} from "@/modules/cms/cms.types";

const INPUT_CLASS =
  "mt-1 block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]";

function newId() {
  return crypto.randomUUID();
}

export function MarketingTrustManager({
  initial,
  onSuccess,
  onError,
}: {
  initial: MarketingTrustData;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [data, setData] = useState<MarketingTrustData>(initial);
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const parsed = marketingTrustSchema.safeParse(data);
    if (!parsed.success) {
      onError(parsed.error.issues[0]?.message ?? "Invalid marketing trust data.");
      setSaving(false);
      return;
    }
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "marketing_trust", value: parsed.data }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        onError(json?.error?.message ?? "Failed to save marketing trust content.");
        return;
      }
      setData(parsed.data);
      onSuccess("Marketing trust content saved. Public sections auto-hide until items are PUBLISHED.");
    } catch {
      onError("Network error saving marketing trust.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-8">
      <LogoEditor
        rows={data.clientLogos}
        onChange={(clientLogos) => setData((prev) => ({ ...prev, clientLogos }))}
        onUploadMessage={onSuccess}
        onUploadError={onError}
      />
      <MetricEditor rows={data.metrics} onChange={(metrics) => setData((prev) => ({ ...prev, metrics }))} />
      <TestimonialEditor
        rows={data.testimonials}
        onChange={(testimonials) => setData((prev) => ({ ...prev, testimonials }))}
        onUploadMessage={onSuccess}
        onUploadError={onError}
      />
      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-[var(--accent-creative)] px-5 py-2.5 text-xs font-semibold text-[var(--text-inverse)] disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save logos, metrics & testimonials"}
      </button>
    </form>
  );
}

function LogoEditor({
  rows,
  onChange,
  onUploadMessage,
  onUploadError,
}: {
  rows: MarketingClientLogo[];
  onChange: (rows: MarketingClientLogo[]) => void;
  onUploadMessage?: (message: string) => void;
  onUploadError?: (message: string) => void;
}) {
  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold">Client / partner logos</h2>
        <button
          type="button"
          className="rounded border border-[var(--border-medium)] px-3 py-1 text-xs font-semibold"
          onClick={() =>
            onChange([
              ...rows,
              {
                id: newId(),
                name: "",
                logoUrl: "",
                websiteUrl: null,
                studio: "BOTH",
                displayOrder: rows.length,
                status: PublishStatus.DRAFT,
              },
            ])
          }
        >
          Add logo
        </button>
      </div>
      <p className="mt-2 text-xs text-[var(--text-muted)]">
        Homepage &amp; Technology page show <strong>PUBLISHED</strong> logos only. No fake logos in seed — upload real
        assets.
      </p>
      <ul className="mt-4 space-y-4">
        {rows.map((row, idx) => (
          <li key={row.id} className="rounded-xl border border-[var(--border-subtle)] p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Name" id={`logo-name-${row.id}`}>
                <input
                  id={`logo-name-${row.id}`}
                  name={`logo-name-${row.id}`}
                  required
                  value={row.name}
                  onChange={(e) => {
                    const next = [...rows];
                    next[idx] = { ...row, name: e.target.value };
                    onChange(next);
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
              <div className="sm:col-span-2">
                <AdminImageUrlField
                  id={`logo-url-${row.id}`}
                  label="Logo image *"
                  folder="shared"
                  value={row.logoUrl}
                  onChange={(logoUrl) => {
                    const next = [...rows];
                    next[idx] = { ...row, logoUrl };
                    onChange(next);
                  }}
                  placeholder="/uploads/client-logo.png or https://…"
                  compactPreview
                  onUploadMessage={onUploadMessage}
                  onUploadError={onUploadError}
                />
              </div>
              <Field label="Website (optional)" id={`logo-site-${row.id}`}>
                <input
                  id={`logo-site-${row.id}`}
                  name={`logo-site-${row.id}`}
                  type="url"
                  value={row.websiteUrl ?? ""}
                  onChange={(e) => {
                    const next = [...rows];
                    next[idx] = { ...row, websiteUrl: e.target.value || null };
                    onChange(next);
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
              <StudioStatusFields
                row={row}
                idPrefix={`logo-${row.id}`}
                onPatch={(patch) => {
                  const next = [...rows];
                  next[idx] = { ...row, ...patch };
                  onChange(next);
                }}
              />
            </div>
            <button
              type="button"
              className="mt-3 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              onClick={() => onChange(rows.filter((r) => r.id !== row.id))}
            >
              Remove logo
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function MetricEditor({
  rows,
  onChange,
}: {
  rows: MarketingMetric[];
  onChange: (rows: MarketingMetric[]) => void;
}) {
  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold">Verified metrics</h2>
        <button
          type="button"
          className="rounded border border-[var(--border-medium)] px-3 py-1 text-xs font-semibold"
          onClick={() =>
            onChange([
              ...rows,
              {
                id: newId(),
                value: "",
                label: "",
                sourceNote: "",
                studio: "BOTH",
                displayOrder: rows.length,
                status: PublishStatus.DRAFT,
              },
            ])
          }
        >
          Add metric
        </button>
      </div>
      <p className="mt-2 text-xs text-[var(--text-muted)]">
        <strong>Source note</strong> is admin-only (not shown on the public site). Publish only verified numbers.
      </p>
      <ul className="mt-4 space-y-4">
        {rows.map((row, idx) => (
          <li key={row.id} className="rounded-xl border border-[var(--border-subtle)] p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Value" id={`metric-value-${row.id}`}>
                <input
                  id={`metric-value-${row.id}`}
                  name={`metric-value-${row.id}`}
                  required
                  value={row.value}
                  onChange={(e) => {
                    const next = [...rows];
                    next[idx] = { ...row, value: e.target.value };
                    onChange(next);
                  }}
                  className={INPUT_CLASS}
                  placeholder="12+"
                />
              </Field>
              <Field label="Label" id={`metric-label-${row.id}`}>
                <input
                  id={`metric-label-${row.id}`}
                  name={`metric-label-${row.id}`}
                  required
                  value={row.label}
                  onChange={(e) => {
                    const next = [...rows];
                    next[idx] = { ...row, label: e.target.value };
                    onChange(next);
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Source note (internal)" id={`metric-source-${row.id}`} className="sm:col-span-2">
                <input
                  id={`metric-source-${row.id}`}
                  name={`metric-source-${row.id}`}
                  value={row.sourceNote ?? ""}
                  onChange={(e) => {
                    const next = [...rows];
                    next[idx] = { ...row, sourceNote: e.target.value };
                    onChange(next);
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
              <StudioStatusFields
                row={row}
                idPrefix={`metric-${row.id}`}
                onPatch={(patch) => {
                  const next = [...rows];
                  next[idx] = { ...row, ...patch };
                  onChange(next);
                }}
              />
            </div>
            <button
              type="button"
              className="mt-3 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              onClick={() => onChange(rows.filter((r) => r.id !== row.id))}
            >
              Remove metric
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function TestimonialEditor({
  rows,
  onChange,
  onUploadMessage,
  onUploadError,
}: {
  rows: MarketingTestimonial[];
  onChange: (rows: MarketingTestimonial[]) => void;
  onUploadMessage?: (message: string) => void;
  onUploadError?: (message: string) => void;
}) {
  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold">Client testimonials</h2>
        <button
          type="button"
          className="rounded border border-[var(--border-medium)] px-3 py-1 text-xs font-semibold"
          onClick={() =>
            onChange([
              ...rows,
              {
                id: newId(),
                quote: "",
                clientName: "",
                role: "",
                company: "",
                avatarUrl: null,
                projectSlug: null,
                studio: "BOTH",
                status: PublishStatus.DRAFT,
                displayOrder: rows.length,
              },
            ])
          }
        >
          Add testimonial
        </button>
      </div>
      <ul className="mt-4 space-y-4">
        {rows.map((row, idx) => (
          <li key={row.id} className="rounded-xl border border-[var(--border-subtle)] p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Quote" id={`test-quote-${row.id}`} className="sm:col-span-2">
                <textarea
                  id={`test-quote-${row.id}`}
                  name={`test-quote-${row.id}`}
                  required
                  rows={3}
                  value={row.quote}
                  onChange={(e) => {
                    const next = [...rows];
                    next[idx] = { ...row, quote: e.target.value };
                    onChange(next);
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Client name" id={`test-name-${row.id}`}>
                <input
                  id={`test-name-${row.id}`}
                  name={`test-name-${row.id}`}
                  required
                  value={row.clientName}
                  onChange={(e) => {
                    const next = [...rows];
                    next[idx] = { ...row, clientName: e.target.value };
                    onChange(next);
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Role" id={`test-role-${row.id}`}>
                <input
                  id={`test-role-${row.id}`}
                  name={`test-role-${row.id}`}
                  value={row.role ?? ""}
                  onChange={(e) => {
                    const next = [...rows];
                    next[idx] = { ...row, role: e.target.value };
                    onChange(next);
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Company" id={`test-co-${row.id}`}>
                <input
                  id={`test-co-${row.id}`}
                  name={`test-co-${row.id}`}
                  value={row.company ?? ""}
                  onChange={(e) => {
                    const next = [...rows];
                    next[idx] = { ...row, company: e.target.value };
                    onChange(next);
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
              <div className="sm:col-span-2">
                <AdminImageUrlField
                  id={`test-avatar-${row.id}`}
                  label="Avatar (optional)"
                  folder="testimonials"
                  value={row.avatarUrl ?? ""}
                  onChange={(avatarUrl) => {
                    const next = [...rows];
                    next[idx] = { ...row, avatarUrl: avatarUrl.trim() ? avatarUrl.trim() : null };
                    onChange(next);
                  }}
                  compactPreview
                  onUploadMessage={onUploadMessage}
                  onUploadError={onUploadError}
                />
              </div>
              <Field label="Portfolio slug (optional)" id={`test-slug-${row.id}`}>
                <input
                  id={`test-slug-${row.id}`}
                  name={`test-slug-${row.id}`}
                  value={row.projectSlug ?? ""}
                  onChange={(e) => {
                    const next = [...rows];
                    next[idx] = { ...row, projectSlug: e.target.value || null };
                    onChange(next);
                  }}
                  className={INPUT_CLASS}
                  placeholder="kagazgo-platform"
                />
              </Field>
              <StudioStatusFields
                row={row}
                idPrefix={`test-${row.id}`}
                onPatch={(patch) => {
                  const next = [...rows];
                  next[idx] = { ...row, ...patch };
                  onChange(next);
                }}
              />
            </div>
            <button
              type="button"
              className="mt-3 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              onClick={() => onChange(rows.filter((r) => r.id !== row.id))}
            >
              Remove testimonial
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function StudioStatusFields({
  row,
  idPrefix,
  onPatch,
}: {
  row: MarketingClientLogo | MarketingMetric | MarketingTestimonial;
  idPrefix: string;
  onPatch: (patch: Partial<MarketingClientLogo | MarketingMetric | MarketingTestimonial>) => void;
}) {
  return (
    <>
      <Field label="Studio filter" id={`${idPrefix}-studio`}>
        <select
          id={`${idPrefix}-studio`}
          name={`${idPrefix}-studio`}
          value={row.studio}
          onChange={(e) =>
            onPatch({ studio: e.target.value as MarketingClientLogo["studio"] })
          }
          className={INPUT_CLASS}
        >
          <option value="BOTH">Both studios</option>
          <option value="TECHNOLOGY">Technology only</option>
          <option value="CREATIVE">Creative only</option>
        </select>
      </Field>
      <Field label="Status" id={`${idPrefix}-status`}>
        <select
          id={`${idPrefix}-status`}
          name={`${idPrefix}-status`}
          value={row.status}
          onChange={(e) => onPatch({ status: e.target.value as PublishStatus })}
          className={INPUT_CLASS}
        >
          <option value={PublishStatus.DRAFT}>DRAFT</option>
          <option value={PublishStatus.PUBLISHED}>PUBLISHED</option>
        </select>
      </Field>
      <Field label="Display order" id={`${idPrefix}-order`}>
        <input
          id={`${idPrefix}-order`}
          name={`${idPrefix}-order`}
          type="number"
          min={0}
          value={row.displayOrder}
          onChange={(e) => onPatch({ displayOrder: Number(e.target.value) })}
          className={INPUT_CLASS}
        />
      </Field>
    </>
  );
}

function Field({
  label,
  id,
  children,
  className = "",
}: {
  label: string;
  id: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-[11px] font-medium text-[var(--text-secondary)]">
        {label}
      </label>
      {children}
    </div>
  );
}