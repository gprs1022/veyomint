"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  Globe2,
  MapPin,
  Search,
  Settings2,
} from "lucide-react";
import type { SeoEntityType } from "@/modules/seo/seo.schema";
import type { SeoHealthIssue } from "@/modules/seo/seo.service";

type SeoTab = "health" | "entities" | "locations" | "redirects";

export interface AdminSeoEntityRow {
  entityType: SeoEntityType;
  id: string;
  slug: string;
  path: string;
  label: string;
  fallbackTitle: string;
  fallbackDescription: string;
  imageUrl: string | null;
  isPublished: boolean;
  seoTitle: string | null;
  metaDescription: string | null;
  canonicalUrl: string | null;
  ogImageUrl: string | null;
  focusKeyword: string | null;
  noIndex: boolean;
}

export interface AdminLocationRow {
  id: string;
  slug: string;
  city: string;
  region: string;
  seoTitle: string;
  metaDescription: string;
  h1: string;
  heroSummary: string;
  bodyMarkdown: string;
  serviceSlugs: string[];
  faqs: Array<{ question: string; answer: string }>;
  canonicalUrl: string | null;
  ogImageUrl: string | null;
  focusKeyword: string | null;
  noIndex: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export interface AdminRedirectRow {
  id: string;
  fromPath: string;
  toPath: string;
  statusCode: number;
  isActive: boolean;
}

export interface AdminSeoDefaults {
  bingVerification: string;
  defaultOgImageUrl: string;
  gtmContainerId: string;
  gaMeasurementId: string;
}

export interface SuperAdminSeoInitialData {
  defaults: AdminSeoDefaults;
  entities: AdminSeoEntityRow[];
  locations: AdminLocationRow[];
  redirects: AdminRedirectRow[];
  healthIssues: SeoHealthIssue[];
}

export function SuperAdminSeoClient({
  initialData,
}: {
  initialData: SuperAdminSeoInitialData;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<SeoTab>("health");
  const [entities, setEntities] = useState(initialData.entities);
  const [locations, setLocations] = useState(initialData.locations);
  const [redirects, setRedirects] = useState(initialData.redirects);
  const [defaults, setDefaults] = useState(initialData.defaults);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Selected entity for live metadata & SERP editing
  const [selectedEntityId, setSelectedEntityId] = useState<string>(
    initialData.entities[0]?.id ?? "",
  );
  const selectedEntity = useMemo(
    () => entities.find((e) => e.id === selectedEntityId) ?? entities[0] ?? null,
    [entities, selectedEntityId],
  );

  const [entityForm, setEntityForm] = useState({
    seoTitle: selectedEntity?.seoTitle ?? "",
    metaDescription: selectedEntity?.metaDescription ?? "",
    canonicalUrl: selectedEntity?.canonicalUrl ?? "",
    ogImageUrl: selectedEntity?.ogImageUrl ?? "",
    focusKeyword: selectedEntity?.focusKeyword ?? "",
    noIndex: selectedEntity?.noIndex ?? false,
  });

  // Location creation form
  const [locForm, setLocForm] = useState({
    slug: "",
    city: "",
    region: "Delhi NCR",
    seoTitle: "",
    metaDescription: "",
    h1: "",
    heroSummary: "",
    bodyMarkdown: "",
    focusKeyword: "",
    sortOrder: 0,
    isPublished: true,
  });

  // Redirect creation form
  const [redirectForm, setRedirectForm] = useState({
    fromPath: "",
    toPath: "",
    statusCode: 308,
  });

  function selectEntity(entity: AdminSeoEntityRow) {
    setSelectedEntityId(entity.id);
    setEntityForm({
      seoTitle: entity.seoTitle ?? "",
      metaDescription: entity.metaDescription ?? "",
      canonicalUrl: entity.canonicalUrl ?? "",
      ogImageUrl: entity.ogImageUrl ?? "",
      focusKeyword: entity.focusKeyword ?? "",
      noIndex: entity.noIndex,
    });
    setStatusMsg(null);
    setErrorMsg(null);
  }

  async function saveEntitySeo(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedEntity) return;
    setBusy(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/super-admin/seo/${selectedEntity.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "entity",
          data: {
            entityType: selectedEntity.entityType,
            seoTitle: entityForm.seoTitle.trim() || null,
            metaDescription: entityForm.metaDescription.trim() || null,
            canonicalUrl: entityForm.canonicalUrl.trim() || null,
            ogImageUrl: entityForm.ogImageUrl.trim() || null,
            focusKeyword: entityForm.focusKeyword.trim() || null,
            noIndex: entityForm.noIndex,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error ?? "Failed to update entity SEO metadata");
      }
      setEntities((prev) =>
        prev.map((item) =>
          item.id === selectedEntity.id
            ? {
                ...item,
                seoTitle: entityForm.seoTitle.trim() || null,
                metaDescription: entityForm.metaDescription.trim() || null,
                canonicalUrl: entityForm.canonicalUrl.trim() || null,
                ogImageUrl: entityForm.ogImageUrl.trim() || null,
                focusKeyword: entityForm.focusKeyword.trim() || null,
                noIndex: entityForm.noIndex,
              }
            : item,
        ),
      );
      setStatusMsg(`Saved SEO metadata for ${selectedEntity.path}`);
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error saving SEO");
    } finally {
      setBusy(false);
    }
  }

  async function createLocationPage(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/super-admin/seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "location",
          data: {
            ...locForm,
            serviceSlugs: [],
            faqs: [],
            noIndex: false,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error ?? "Failed to create location hub");
      }
      setLocations((prev) => [...prev, { ...json.data.location, serviceSlugs: [], faqs: [] }]);
      setLocForm({
        slug: "",
        city: "",
        region: "Delhi NCR",
        seoTitle: "",
        metaDescription: "",
        h1: "",
        heroSummary: "",
        bodyMarkdown: "",
        focusKeyword: "",
        sortOrder: 0,
        isPublished: true,
      });
      setStatusMsg(`Created /locations/${json.data.location.slug}`);
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to create location page");
    } finally {
      setBusy(false);
    }
  }

  async function deleteLocation(id: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/super-admin/seo/${id}?type=location`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Delete failed");
      setLocations((prev) => prev.filter((l) => l.id !== id));
      setStatusMsg("Deleted location hub");
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setBusy(false);
    }
  }

  async function createRedirect(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/super-admin/seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "redirect",
          data: { ...redirectForm, isActive: true },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Failed to create redirect");
      setRedirects((prev) => [json.data.redirect, ...prev]);
      setRedirectForm({ fromPath: "", toPath: "", statusCode: 308 });
      setStatusMsg(`Added ${json.data.redirect.statusCode} redirect rule`);
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to create redirect");
    } finally {
      setBusy(false);
    }
  }

  async function deleteRedirect(id: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/super-admin/seo/${id}?type=redirect`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Delete failed");
      setRedirects((prev) => prev.filter((r) => r.id !== id));
      setStatusMsg("Removed redirect rule");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setBusy(false);
    }
  }

  async function saveGlobalDefaults(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/super-admin/seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "defaults", data: defaults }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Failed to save defaults");
      setStatusMsg("Updated global SEO & Analytics verification settings.");
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusy(false);
    }
  }

  const previewTitle =
    entityForm.seoTitle.trim() || selectedEntity?.fallbackTitle || "Veyomint Page";
  const previewDescription =
    entityForm.metaDescription.trim() ||
    selectedEntity?.fallbackDescription ||
    "Veyomint Technology Studio & Creator Studio.";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">SEO, Local Search &amp; Schema Manager</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Manage page metadata, regional service hubs, permanent redirects, and automated health checks.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "health", label: `Health (${initialData.healthIssues.length})`, icon: AlertTriangle },
              { id: "entities", label: `Page Metadata (${entities.length})`, icon: Search },
              { id: "locations", label: `Locations (${locations.length})`, icon: MapPin },
              { id: "redirects", label: `Redirects & Global (${redirects.length})`, icon: Settings2 },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                  tab === item.id
                    ? "border-[var(--accent-tech)] bg-[var(--accent-tech-bg)] text-[var(--accent-tech-ink)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] px-4 py-3 text-xs text-[var(--accent-creative-ink)]">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-200">
          {errorMsg}
        </div>
      )}

      {tab === "health" && (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h2 className="text-lg font-bold">Automated SEO Health Warnings</h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Checks published Services, Products, Projects, Blog Posts, Courses, Team Profiles, Locations, and Redirects for missing/long metadata, duplicate titles, or indexing conflicts.
          </p>

          {initialData.healthIssues.length === 0 ? (
            <p className="mt-6 rounded-xl border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] p-4 text-sm text-[var(--accent-creative-ink)]">
              No SEO warnings detected across currently published records.
            </p>
          ) : (
            <div className="mt-6 space-y-3">
              {initialData.healthIssues.map((issue, idx) => (
                <div
                  key={`${issue.code}-${issue.path}-${idx}`}
                  className={`rounded-xl border p-4 text-xs ${
                    issue.severity === "error"
                      ? "border-red-500/35 bg-red-500/10 text-red-100"
                      : "border-amber-500/35 bg-amber-500/10 text-amber-100"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold uppercase tracking-wider">{issue.code}</span>
                    <span className="font-[var(--font-jetbrains-mono)] opacity-80">
                      {issue.path}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm">{issue.message}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === "entities" && (
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="max-h-[580px] space-y-2 overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-5">
            <h2 className="px-2 text-sm font-bold text-[var(--text-primary)]">
              Dynamic Pages ({entities.length})
            </h2>
            {entities.map((item) => (
              <button
                key={`${item.entityType}-${item.id}`}
                type="button"
                onClick={() => selectEntity(item)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-left transition ${
                  selectedEntity?.id === item.id
                    ? "border-[var(--accent-tech)] bg-[var(--accent-tech-bg)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface-hover)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-creative-ink)]">
                    {item.entityType}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {item.noIndex ? "noIndex" : item.isPublished ? "Live" : "Draft"}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-sm font-semibold text-[var(--text-primary)]">
                  {item.label}
                </p>
                <p className="truncate font-[var(--font-jetbrains-mono)] text-[11px] text-[var(--text-muted)]">
                  {item.path}
                </p>
              </button>
            ))}
          </div>

          {selectedEntity && (
            <div className="space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-7">
              <div>
                <h2 className="text-lg font-bold">Edit Metadata: {selectedEntity.label}</h2>
                <p className="text-xs text-[var(--text-muted)]">{selectedEntity.path}</p>
              </div>

              {/* Live Google SERP Preview */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Google Search Snippet Preview
                </p>
                <p className="mt-2 truncate text-xs text-[var(--accent-creative-ink)]">
                  https://veyomint.com{selectedEntity.path}
                </p>
                <p className="mt-0.5 text-base font-semibold text-[var(--accent-tech-ink)]">
                  {previewTitle} | Veyomint
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                  {previewDescription}
                </p>
              </div>

              <form onSubmit={saveEntitySeo} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold">
                    SEO Title ({entityForm.seoTitle.length}/60 recommended)
                  </label>
                  <input
                    value={entityForm.seoTitle}
                    onChange={(e) => setEntityForm((f) => ({ ...f, seoTitle: e.target.value }))}
                    placeholder={selectedEntity.fallbackTitle}
                    className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold">
                    Meta Description ({entityForm.metaDescription.length}/160 recommended)
                  </label>
                  <textarea
                    rows={3}
                    value={entityForm.metaDescription}
                    onChange={(e) =>
                      setEntityForm((f) => ({ ...f, metaDescription: e.target.value }))
                    }
                    placeholder={selectedEntity.fallbackDescription}
                    className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold">Focus Keyword</label>
                    <input
                      value={entityForm.focusKeyword}
                      onChange={(e) =>
                        setEntityForm((f) => ({ ...f, focusKeyword: e.target.value }))
                      }
                      placeholder="e.g. flutter app development company in india"
                      className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Canonical URL Override</label>
                    <input
                      value={entityForm.canonicalUrl}
                      onChange={(e) =>
                        setEntityForm((f) => ({ ...f, canonicalUrl: e.target.value }))
                      }
                      placeholder={`https://veyomint.com${selectedEntity.path}`}
                      className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold">Open Graph / Social Image URL</label>
                  <input
                    value={entityForm.ogImageUrl}
                    onChange={(e) => setEntityForm((f) => ({ ...f, ogImageUrl: e.target.value }))}
                    placeholder={selectedEntity.imageUrl ?? "/og-image.png"}
                    className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={entityForm.noIndex}
                    onChange={(e) => setEntityForm((f) => ({ ...f, noIndex: e.target.checked }))}
                  />
                  Exclude this page from search indexing (`noindex`)
                </label>

                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-[var(--accent-tech)] px-5 py-2.5 text-sm font-semibold text-[var(--bg-canvas)] disabled:opacity-60"
                >
                  {busy ? "Saving..." : "Save Page SEO"}
                </button>
              </form>
            </div>
          )}
        </section>
      )}

      {tab === "locations" && (
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-5">
            <h2 className="text-lg font-bold">Published Location Hubs ({locations.length})</h2>
            {locations.map((loc) => (
              <div
                key={loc.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
              >
                <div>
                  <p className="text-sm font-bold">{loc.city}</p>
                  <p className="text-xs text-[var(--accent-creative-ink)]">{loc.region}</p>
                  <p className="mt-1 font-[var(--font-jetbrains-mono)] text-xs text-[var(--text-muted)]">
                    /locations/{loc.slug}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => deleteLocation(loc.id)}
                  className="rounded-md border border-red-500/40 px-2.5 py-1 text-xs text-red-300 hover:bg-red-500/15"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={createLocationPage}
            className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-7"
          >
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Globe2 className="h-5 w-5 text-[var(--accent-tech-ink)]" aria-hidden="true" />
              Create Regional Location Hub
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <input
                required
                value={locForm.slug}
                onChange={(e) => setLocForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="slug (e.g. noida)"
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
              <input
                required
                value={locForm.city}
                onChange={(e) => setLocForm((f) => ({ ...f, city: e.target.value }))}
                placeholder="City (e.g. Noida)"
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
              <input
                required
                value={locForm.region}
                onChange={(e) => setLocForm((f) => ({ ...f, region: e.target.value }))}
                placeholder="Region (e.g. Delhi NCR)"
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
            </div>

            <input
              required
              value={locForm.seoTitle}
              onChange={(e) => setLocForm((f) => ({ ...f, seoTitle: e.target.value }))}
              placeholder="SEO Title (<= 60 chars)"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={2}
              value={locForm.metaDescription}
              onChange={(e) => setLocForm((f) => ({ ...f, metaDescription: e.target.value }))}
              placeholder="Meta Description (110-160 chars)"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
            />
            <input
              required
              value={locForm.h1}
              onChange={(e) => setLocForm((f) => ({ ...f, h1: e.target.value }))}
              placeholder="Page H1 Headline"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={2}
              value={locForm.heroSummary}
              onChange={(e) => setLocForm((f) => ({ ...f, heroSummary: e.target.value }))}
              placeholder="Hero summary describing genuine coverage for this city"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={5}
              value={locForm.bodyMarkdown}
              onChange={(e) => setLocForm((f) => ({ ...f, bodyMarkdown: e.target.value }))}
              placeholder="Original Markdown body content for this regional page"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm font-[var(--font-jetbrains-mono)]"
            />
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-[var(--accent-creative)] px-5 py-2.5 text-sm font-semibold text-[var(--text-inverse)]"
            >
              {busy ? "Creating..." : "Publish Location Hub"}
            </button>
          </form>
        </section>
      )}

      {tab === "redirects" && (
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-6">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <ArrowRightLeft className="h-5 w-5 text-[var(--accent-tech-ink)]" aria-hidden="true" />
              Redirect Rules
            </h2>
            <form onSubmit={createRedirect} className="grid gap-3 sm:grid-cols-4">
              <input
                required
                value={redirectForm.fromPath}
                onChange={(e) => setRedirectForm((f) => ({ ...f, fromPath: e.target.value }))}
                placeholder="/old-path"
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs sm:col-span-2"
              />
              <input
                required
                value={redirectForm.toPath}
                onChange={(e) => setRedirectForm((f) => ({ ...f, toPath: e.target.value }))}
                placeholder="/new-path"
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
              />
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-[var(--accent-tech)] px-3 py-2 text-xs font-semibold text-[var(--bg-canvas)]"
              >
                Add 308
              </button>
            </form>

            <div className="space-y-2 pt-2">
              {redirects.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs"
                >
                  <span className="font-[var(--font-jetbrains-mono)]">
                    {r.statusCode}: {r.fromPath} → {r.toPath}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteRedirect(r.id)}
                    className="text-red-300 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={saveGlobalDefaults}
            className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-6"
          >
            <h2 className="text-lg font-bold">Global Search &amp; Analytics Config</h2>
            <div>
              <label className="block text-xs font-semibold">Bing Webmaster Verification Key</label>
              <input
                value={defaults.bingVerification}
                onChange={(e) =>
                  setDefaults((d) => ({ ...d, bingVerification: e.target.value }))
                }
                placeholder="msvalidate.01 token"
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">GTM Container ID (Reference)</label>
              <input
                value={defaults.gtmContainerId}
                onChange={(e) => setDefaults((d) => ({ ...d, gtmContainerId: e.target.value }))}
                placeholder="GTM-XXXXXXX"
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">GA4 Measurement ID (Reference)</label>
              <input
                value={defaults.gaMeasurementId}
                onChange={(e) => setDefaults((d) => ({ ...d, gaMeasurementId: e.target.value }))}
                placeholder="G-XXXXXXXXXX"
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-[var(--accent-creative)] px-5 py-2.5 text-sm font-semibold text-[var(--text-inverse)]"
            >
              {busy ? "Saving..." : "Save Global SEO Config"}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
