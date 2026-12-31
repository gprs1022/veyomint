"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminImageUrlField } from "@/components/admin/AdminImageUrlField";
import type { CmsCollectionConfig, CmsFieldConfig } from "@/components/admin/cms-schemas";

const INPUT_CLASS =
  "mt-1 block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)] focus:outline-none";

type RecordRow = Record<string, unknown> & { id: string };

function buildInitialDraft(fields: CmsFieldConfig[], source?: RecordRow | null): Record<string, string | boolean> {
  const draft: Record<string, string | boolean> = {};
  for (const field of fields) {
    const raw = source ? source[field.key] : field.defaultValue;
    if (field.kind === "checkbox") {
      draft[field.key] = Boolean(raw);
    } else if (field.kind === "list") {
      const arr = Array.isArray(raw) ? raw.map((item) => String(item)) : [];
      draft[field.key] = arr.join("\n");
    } else if (field.kind === "json") {
      try {
        draft[field.key] = JSON.stringify(raw ?? field.defaultValue ?? {}, null, 2);
      } catch {
        draft[field.key] = "{}";
      }
    } else if (raw === null || raw === undefined) {
      draft[field.key] = "";
    } else {
      draft[field.key] = String(raw);
    }
  }
  return draft;
}

function serializeDraft(
  fields: CmsFieldConfig[],
  draft: Record<string, string | boolean>,
): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  for (const field of fields) {
    const raw = draft[field.key];
    if (field.kind === "checkbox") {
      payload[field.key] = Boolean(raw);
      continue;
    }

    const str = String(raw ?? "");
    if (field.kind === "number") {
      payload[field.key] = str.trim() === "" ? 0 : Number(str);
      continue;
    }

    if (field.kind === "list") {
      payload[field.key] = str
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean);
      continue;
    }

    if (field.kind === "json") {
      const trimmed = str.trim();
      if (!trimmed) {
        payload[field.key] = field.defaultValue;
      } else {
        try {
          payload[field.key] = JSON.parse(trimmed);
        } catch {
          throw new Error(`Invalid JSON in field "${field.label}"`);
        }
      }
      continue;
    }

    if (field.nullableWhenEmpty && str.trim() === "") {
      payload[field.key] = null;
    } else {
      payload[field.key] = str;
    }
  }
  return payload;
}

export function CmsCollectionEditor({
  config,
  onSuccess,
  onError,
}: {
  config: CmsCollectionConfig;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}) {
  const router = useRouter();
  const [items, setItems] = useState<RecordRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Record<string, string | boolean>>(() =>
    buildInitialDraft(config.fields),
  );

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${config.endpoint}?limit=50`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onError(json?.error?.message ?? `Failed to load ${config.label}.`);
        return;
      }
      setItems((json.data?.items ?? []) as RecordRow[]);
    } catch {
      onError(`Network error loading ${config.label}.`);
    } finally {
      setLoading(false);
    }
  }, [config.endpoint, config.label, onError]);

  useEffect(() => {
    setEditingId(null);
    setDraft(buildInitialDraft(config.fields));
    void loadItems();
  }, [config, loadItems]);

  function startCreate() {
    setEditingId(null);
    setDraft(buildInitialDraft(config.fields));
  }

  function startEdit(item: RecordRow) {
    setEditingId(item.id);
    setDraft(buildInitialDraft(config.fields, item));
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = serializeDraft(config.fields, draft);
      const url = editingId ? `${config.endpoint}/${editingId}` : config.endpoint;
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        const firstIssue = Array.isArray(json?.error?.details)
          ? json.error.details[0]?.path
            ? `${json.error.details[0].path}: ${json.error.details[0].message}`
            : undefined
          : undefined;
        onError(firstIssue ?? json?.error?.message ?? `Unable to save ${config.label}.`);
        return;
      }

      onSuccess(
        editingId
          ? `Updated ${config.label} entry and revalidated cache.`
          : `Created ${config.label} entry and revalidated cache.`,
      );
      startCreate();
      await loadItems();
      router.refresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : `Unable to save ${config.label}.`);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: RecordRow) {
    const title = String(item[config.titleKey] ?? item.id);
    if (!window.confirm(`Delete "${title}"? This action is recorded in admin audit logs.`)) {
      return;
    }

    try {
      const res = await fetch(`${config.endpoint}/${item.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onError(json?.error?.message ?? `Unable to delete "${title}".`);
        return;
      }
      if (editingId === item.id) {
        startCreate();
      }
      onSuccess(`Deleted "${title}" and revalidated cache.`);
      await loadItems();
      router.refresh();
    } catch {
      onError(`Network error deleting "${title}".`);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold">{config.label}</h2>
          <button
            type="button"
            onClick={startCreate}
            className="rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--accent-tech-ink)] hover:bg-[var(--bg-surface-hover)]"
          >
            + New
          </button>
        </div>

        {loading ? (
          <p className="mt-4 text-xs text-[var(--text-muted)]">Loading records...</p>
        ) : items.length === 0 ? (
          <p className="mt-4 text-xs text-[var(--text-muted)]">No records yet. Create one using the editor.</p>
        ) : (
          <div className="mt-4 max-h-[620px] space-y-2 overflow-y-auto pr-1">
            {items.map((item) => {
              const title = String(item[config.titleKey] ?? item.id);
              const sub = config.subtitleKey ? String(item[config.subtitleKey] ?? "") : "";
              const status = config.statusKey ? String(item[config.statusKey] ?? "") : "";
              const isSelected = editingId === item.id;

              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3 text-xs transition ${
                    isSelected
                      ? "border-[var(--border-tech)] bg-[var(--accent-tech-bg)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[var(--text-primary)]">{title}</p>
                      <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                        {[sub, status].filter(Boolean).join(" • ")}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="rounded border border-[var(--border-medium)] px-2 py-1 text-[11px] font-medium hover:bg-[var(--bg-surface-hover)]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="rounded border border-red-500/40 px-2 py-1 text-[11px] font-medium text-red-400 hover:bg-red-500/10"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-bold">
            {editingId ? `Edit ${config.label}` : `Create ${config.label}`}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={startCreate}
              className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              Cancel editing
            </button>
          )}
        </div>

        <form onSubmit={handleSave} className="mt-4 grid gap-3 sm:grid-cols-2">
          {config.fields.map((field) => {
            const fieldId = `cms-${config.id}-${field.key}`;
            const val = draft[field.key];
            const wrapperClass = field.fullWidth ? "sm:col-span-2" : "";

            if (field.kind === "checkbox") {
              return (
                <label
                  key={field.key}
                  htmlFor={fieldId}
                  className={`flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-secondary)] ${wrapperClass}`}
                >
                  <input
                    id={fieldId}
                    type="checkbox"
                    checked={Boolean(val)}
                    onChange={(e) => setDraft((prev) => ({ ...prev, [field.key]: e.target.checked }))}
                  />
                  {field.label}
                </label>
              );
            }

            if (field.kind === "image" && field.uploadFolder) {
              return (
                <div key={field.key} className={wrapperClass}>
                  <AdminImageUrlField
                    id={fieldId}
                    label={field.label}
                    folder={field.uploadFolder}
                    value={String(val ?? "")}
                    placeholder={field.placeholder}
                    compactPreview
                    onChange={(next) => setDraft((prev) => ({ ...prev, [field.key]: next }))}
                    onUploadMessage={onSuccess}
                    onUploadError={onError}
                  />
                </div>
              );
            }

            return (
              <div key={field.key} className={wrapperClass}>
                <label htmlFor={fieldId} className="block text-[11px] font-medium text-[var(--text-secondary)]">
                  {field.label}
                </label>

                {field.kind === "select" ? (
                  <select
                    id={fieldId}
                    value={String(val ?? "")}
                    onChange={(e) => setDraft((prev) => ({ ...prev, [field.key]: e.target.value }))}
                    className={INPUT_CLASS}
                  >
                    {field.options?.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                ) : field.kind === "textarea" || field.kind === "list" || field.kind === "json" ? (
                  <textarea
                    id={fieldId}
                    required={field.required}
                    rows={field.kind === "json" ? 6 : 4}
                    value={String(val ?? "")}
                    placeholder={field.placeholder}
                    onChange={(e) => setDraft((prev) => ({ ...prev, [field.key]: e.target.value }))}
                    className={`${INPUT_CLASS} ${field.kind === "json" ? "font-[var(--font-jetbrains-mono)] text-[11px]" : ""}`}
                  />
                ) : (
                  <input
                    id={fieldId}
                    type={field.kind === "number" ? "number" : "text"}
                    required={field.required}
                    value={String(val ?? "")}
                    placeholder={field.placeholder}
                    onChange={(e) => setDraft((prev) => ({ ...prev, [field.key]: e.target.value }))}
                    className={INPUT_CLASS}
                  />
                )}
              </div>
            );
          })}

          <div className="sm:col-span-2 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[var(--accent-creative)] px-5 py-2.5 text-xs font-semibold text-[var(--text-inverse)] transition hover:opacity-90 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? `Save Changes (${config.label})`
                  : `Create ${config.label}`}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
