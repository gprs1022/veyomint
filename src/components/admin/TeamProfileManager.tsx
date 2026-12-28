"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toSafeAssetUrl } from "@/lib/url";
import { getNameInitials, type TeamAchievementItem, type TeamExperienceItem } from "@/modules/cms/cms.types";

type PublishStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

interface TeamMemberRow {
  id: string;
  slug: string;
  name: string;
  role: string;
  department: string;
  specialization: string | null;
  location: string | null;
  bio: string;
  avatarUrl: string | null;
  capabilities: string[];
  socialLinks: Array<{ label: string; url: string }>;
  experience: TeamExperienceItem[];
  achievements: TeamAchievementItem[];
  sortOrder: number;
  status: PublishStatus;
}

interface ExperienceDraft {
  company: string;
  role: string;
  location: string;
  period: string;
  highlightsText: string;
}

interface AchievementDraft {
  title: string;
  subtitle: string;
  metric: string;
  url: string;
}

interface TeamFormDraft {
  slug: string;
  name: string;
  role: string;
  department: string;
  specialization: string;
  location: string;
  bio: string;
  avatarUrl: string;
  capabilities: string[];
  socialLinks: Array<{ label: string; url: string }>;
  experience: ExperienceDraft[];
  achievements: AchievementDraft[];
  sortOrder: number;
  status: PublishStatus;
}

const INPUT_CLASS =
  "mt-1 block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)] focus:outline-none";

const DEPARTMENT_PRESETS = ["Leadership", "Engineering", "Creative Studio", "Operations"];

const EMPTY_DRAFT = (nextSortOrder = 0): TeamFormDraft => ({
  slug: "",
  name: "",
  role: "",
  department: "Engineering",
  specialization: "",
  location: "",
  bio: "",
  avatarUrl: "",
  capabilities: [],
  socialLinks: [{ label: "LinkedIn", url: "" }],
  experience: [],
  achievements: [],
  sortOrder: nextSortOrder,
  status: "DRAFT",
});

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function toDraft(row: TeamMemberRow): TeamFormDraft {
  return {
    slug: row.slug,
    name: row.name,
    role: row.role,
    department: row.department,
    specialization: row.specialization ?? "",
    location: row.location ?? "",
    bio: row.bio,
    avatarUrl: row.avatarUrl ?? "",
    capabilities: Array.isArray(row.capabilities) ? row.capabilities : [],
    socialLinks: Array.isArray(row.socialLinks) ? row.socialLinks : [],
    experience: Array.isArray(row.experience)
      ? row.experience.map((exp) => ({
          company: exp.company ?? "",
          role: exp.role ?? "",
          location: exp.location ?? "",
          period: exp.period ?? "",
          highlightsText: Array.isArray(exp.highlights) ? exp.highlights.join("\n") : "",
        }))
      : [],
    achievements: Array.isArray(row.achievements)
      ? row.achievements.map((a) => ({
          title: a.title ?? "",
          subtitle: a.subtitle ?? "",
          metric: a.metric ?? "",
          url: a.url ?? "",
        }))
      : [],
    sortOrder: row.sortOrder ?? 0,
    status: row.status ?? "PUBLISHED",
  };
}

function serializeTeamPayload(draft: TeamFormDraft) {
  return {
    slug: draft.slug.trim(),
    name: draft.name.trim(),
    role: draft.role.trim(),
    department: draft.department.trim(),
    specialization: draft.specialization.trim() ? draft.specialization.trim() : null,
    location: draft.location.trim() ? draft.location.trim() : null,
    bio: draft.bio.trim(),
    avatarUrl: draft.avatarUrl.trim() ? draft.avatarUrl.trim() : null,
    capabilities: draft.capabilities.map((s) => s.trim()).filter(Boolean),
    socialLinks: draft.socialLinks
      .filter((l) => l.label.trim() && l.url.trim())
      .map((l) => ({ label: l.label.trim(), url: l.url.trim() })),
    experience: draft.experience
      .filter((e) => e.company.trim() && e.role.trim() && e.period.trim())
      .map((e) => ({
        company: e.company.trim(),
        role: e.role.trim(),
        ...(e.location.trim() ? { location: e.location.trim() } : {}),
        period: e.period.trim(),
        highlights: e.highlightsText
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
      })),
    achievements: draft.achievements
      .filter((a) => a.title.trim())
      .map((a) => ({
        title: a.title.trim(),
        ...(a.subtitle.trim() ? { subtitle: a.subtitle.trim() } : {}),
        ...(a.metric.trim() ? { metric: a.metric.trim() } : {}),
        ...(a.url.trim() ? { url: a.url.trim() } : {}),
      })),
    sortOrder: Number.isFinite(draft.sortOrder) ? Math.max(0, Math.trunc(draft.sortOrder)) : 0,
    status: draft.status,
  };
}

export function TeamProfileManager({
  onSuccess,
  onError,
}: {
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}) {
  const router = useRouter();
  const [items, setItems] = useState<TeamMemberRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"ALL" | PublishStatus>("ALL");
  const [skillInput, setSkillInput] = useState("");
  const [draft, setDraft] = useState<TeamFormDraft>(() => EMPTY_DRAFT(1));

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/team?limit=50", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onError(json?.error?.message ?? "Failed to load team members.");
        return;
      }
      setItems((json.data?.items ?? []) as TeamMemberRow[]);
    } catch {
      onError("Network error loading team members.");
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  const filteredItems = useMemo(() => {
    if (statusFilter === "ALL") return items;
    return items.filter((item) => item.status === statusFilter);
  }, [items, statusFilter]);

  function startCreate() {
    const maxOrder = items.reduce((acc, item) => Math.max(acc, item.sortOrder ?? 0), 0);
    setEditingId(null);
    setSlugTouched(false);
    setSkillInput("");
    setDraft(EMPTY_DRAFT(maxOrder + 1));
  }

  function startEdit(item: TeamMemberRow) {
    setEditingId(item.id);
    setSlugTouched(true);
    setSkillInput("");
    setDraft(toDraft(item));
  }

  async function persistMember(id: string | null, payload: ReturnType<typeof serializeTeamPayload>) {
    const url = id ? `/api/admin/team/${id}` : "/api/admin/team";
    const method = id ? "PATCH" : "POST";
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
          : json.error.details[0]?.message
        : undefined;
      throw new Error(firstIssue ?? json?.error?.message ?? "Unable to save team member.");
    }
    return json.data?.item as TeamMemberRow;
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = serializeTeamPayload(draft);
      const saved = await persistMember(editingId, payload);
      onSuccess(
        editingId
          ? `Updated team profile "${saved.name}" and revalidated /team cache.`
          : `Created team profile "${saved.name}" and revalidated /team cache.`,
      );
      await loadItems();
      if (!editingId) {
        startCreate();
      }
      router.refresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to save team member.");
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickStatus(item: TeamMemberRow, nextStatus: PublishStatus) {
    try {
      const payload = serializeTeamPayload({
        ...toDraft(item),
        status: nextStatus,
      });
      await persistMember(item.id, payload);
      if (editingId === item.id) {
        setDraft((prev) => ({ ...prev, status: nextStatus }));
      }
      onSuccess(`Set "${item.name}" to ${nextStatus}.`);
      await loadItems();
      router.refresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Unable to update visibility.");
    }
  }

  async function handleMoveOrder(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    const current = filteredItems[index];
    const swapWith = filteredItems[targetIndex];
    if (!current || !swapWith) return;
    const currentOrder = current.sortOrder;
    const swapOrder =
      swapWith.sortOrder === current.sortOrder ? current.sortOrder + direction : swapWith.sortOrder;

    try {
      await Promise.all([
        persistMember(current.id, serializeTeamPayload({ ...toDraft(current), sortOrder: swapOrder })),
        persistMember(swapWith.id, serializeTeamPayload({ ...toDraft(swapWith), sortOrder: currentOrder })),
      ]);
      onSuccess(`Updated display order for "${current.name}".`);
      await loadItems();
      router.refresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Unable to reorder team members.");
    }
  }

  async function handleDelete(item: TeamMemberRow) {
    if (!window.confirm(`Delete team profile "${item.name}"? This is recorded in admin audit logs.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/team/${item.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onError(json?.error?.message ?? `Unable to delete "${item.name}".`);
        return;
      }
      if (editingId === item.id) {
        startCreate();
      }
      onSuccess(`Deleted "${item.name}" and revalidated /team cache.`);
      await loadItems();
      router.refresh();
    } catch {
      onError(`Network error deleting "${item.name}".`);
    }
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/media", { method: "POST", body });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onError(json?.error?.message ?? "Failed to upload photo (max 512 KB PNG/JPEG/WebP).");
        return;
      }
      setDraft((prev) => ({ ...prev, avatarUrl: String(json.data.url) }));
      onSuccess(`Uploaded profile photo "${json.data.filename}". Remember to click Save.`);
    } catch {
      onError("Network error uploading photo.");
    } finally {
      setUploadingPhoto(false);
    }
  }

  function addSkillsFromInput() {
    const next = skillInput
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s && !draft.capabilities.includes(s));
    if (next.length > 0) {
      setDraft((prev) => ({ ...prev, capabilities: [...prev.capabilities, ...next] }));
    }
    setSkillInput("");
  }

  const safeAvatarPreview = toSafeAssetUrl(draft.avatarUrl);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Roster Column */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold">Team &amp; Engineering Roster</h2>
            <p className="text-[11px] text-[var(--text-muted)]">
              Drafts remain hidden from /team until published.
            </p>
          </div>
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-creative)] px-3 py-1.5 text-xs font-semibold text-[var(--text-inverse)]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Member
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {(["ALL", "PUBLISHED", "DRAFT", "ARCHIVED"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition ${
                statusFilter === st
                  ? "border-[var(--border-tech)] bg-[var(--accent-tech-bg)] text-[var(--accent-tech-ink)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="mt-4 text-xs text-[var(--text-muted)]">Loading team profiles...</p>
        ) : filteredItems.length === 0 ? (
          <p className="mt-4 text-xs text-[var(--text-muted)]">
            No profiles match this filter.
          </p>
        ) : (
          <div className="mt-4 max-h-[760px] space-y-2.5 overflow-y-auto pr-1">
            {filteredItems.map((item, idx) => {
              const avatar = toSafeAssetUrl(item.avatarUrl);
              const selected = editingId === item.id;
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3 text-xs transition ${
                    selected
                      ? "border-[var(--border-tech)] bg-[var(--accent-tech-bg)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {avatar ? (
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[var(--border-medium)] bg-[var(--bg-surface)]">
                        <Image
                          src={avatar}
                          alt={item.name}
                          fill
                          sizes="40px"
                          unoptimized={avatar.startsWith("http") || avatar.startsWith("/api/media/")}
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-medium)] bg-[var(--bg-surface)] text-[11px] font-bold text-[var(--accent-tech-ink)]">
                        {getNameInitials(item.name)}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="truncate font-bold text-[var(--text-primary)]">{item.name}</p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            item.status === "PUBLISHED"
                              ? "bg-[var(--accent-creative-bg)] text-[var(--accent-creative-ink)]"
                              : item.status === "DRAFT"
                                ? "bg-amber-500/15 text-amber-400"
                                : "bg-white/10 text-[var(--text-muted)]"
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <p className="truncate text-[11px] text-[var(--text-secondary)]">{item.role}</p>
                      <p className="truncate text-[10px] text-[var(--text-muted)]">
                        {item.department} • Order #{item.sortOrder}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Move ${item.name} up`}
                        disabled={idx === 0}
                        onClick={() => void handleMoveOrder(idx, -1)}
                        className="rounded border border-[var(--border-subtle)] p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${item.name} down`}
                        disabled={idx === filteredItems.length - 1}
                        onClick={() => void handleMoveOrder(idx, 1)}
                        className="rounded border border-[var(--border-subtle)] p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleQuickStatus(
                            item,
                            item.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED",
                          )
                        }
                        className="rounded border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] font-medium hover:bg-[var(--bg-surface-hover)]"
                      >
                        {item.status === "PUBLISHED" ? "Set Draft" : "Publish"}
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="rounded border border-[var(--border-medium)] px-2.5 py-1 text-[11px] font-medium hover:bg-[var(--bg-surface-hover)]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(item)}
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

      {/* Clean Zero-JSON Editor Column */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold">
              {editingId ? `Edit Profile: ${draft.name}` : "Create Team & Engineering Profile"}
            </h3>
            <p className="text-[11px] text-[var(--text-muted)]">
              Clean structured fields — upload photos directly, add LinkedIn/GitHub links, experience, and achievements without JSON.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {editingId && draft.status === "PUBLISHED" && draft.slug && (
              <a
                href={`/team/${draft.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-medium)] px-2.5 py-1 text-[11px] font-medium text-[var(--accent-tech-ink)] hover:bg-[var(--bg-surface-hover)]"
              >
                Public View <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
            {editingId && (
              <button
                type="button"
                onClick={startCreate}
                className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                + New Profile
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-5">
          {/* Avatar Photo Upload & Preview */}
          <div className="flex flex-col gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 p-4 sm:flex-row sm:items-center">
            {safeAvatarPreview ? (
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-surface)]">
                <Image
                  src={safeAvatarPreview}
                  alt={draft.name || "Profile preview"}
                  fill
                  sizes="64px"
                  unoptimized={
                    safeAvatarPreview.startsWith("http") || safeAvatarPreview.startsWith("/api/media/")
                  }
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-tech)] bg-[var(--accent-tech-bg)] text-base font-bold text-[var(--accent-tech-ink)]">
                {getNameInitials(draft.name)}
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-surface-hover)]">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  {uploadingPhoto ? "Uploading..." : "Upload Photo (PNG/JPG/WebP ≤ 512 KB)"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={uploadingPhoto}
                    onChange={(e) => void handleAvatarUpload(e)}
                    className="sr-only"
                  />
                </label>
                {draft.avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, avatarUrl: "" }))}
                    className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-muted)] hover:text-red-400"
                  >
                    Remove Photo
                  </button>
                )}
              </div>
              <input
                type="text"
                value={draft.avatarUrl}
                placeholder="Or paste /team/photo.jpg or https://... URL"
                onChange={(e) => setDraft((prev) => ({ ...prev, avatarUrl: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          {/* Core Identity Fields */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={draft.name}
                placeholder="Satyam Garg"
                onChange={(e) => {
                  const nextName = e.target.value;
                  setDraft((prev) => ({
                    ...prev,
                    name: nextName,
                    slug: slugTouched ? prev.slug : toSlug(nextName),
                  }));
                }}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
                URL Slug *
              </label>
              <input
                type="text"
                required
                value={draft.slug}
                placeholder="satyam-garg"
                onChange={(e) => {
                  setSlugTouched(true);
                  setDraft((prev) => ({ ...prev, slug: e.target.value.toLowerCase() }));
                }}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
                Designation / Role *
              </label>
              <input
                type="text"
                required
                value={draft.role}
                placeholder="Full Stack Engineer"
                onChange={(e) => setDraft((prev) => ({ ...prev, role: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
                Department *
              </label>
              <select
                value={DEPARTMENT_PRESETS.includes(draft.department) ? draft.department : "Engineering"}
                onChange={(e) => setDraft((prev) => ({ ...prev, department: e.target.value }))}
                className={INPUT_CLASS}
              >
                {DEPARTMENT_PRESETS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
                Specialization (Optional)
              </label>
              <input
                type="text"
                value={draft.specialization}
                placeholder="Frontend Architecture & Design Systems"
                onChange={(e) => setDraft((prev) => ({ ...prev, specialization: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
                Location (Optional)
              </label>
              <input
                type="text"
                value={draft.location}
                placeholder="Indore, India"
                onChange={(e) => setDraft((prev) => ({ ...prev, location: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
                Visibility Status
              </label>
              <select
                value={draft.status}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, status: e.target.value as PublishStatus }))
                }
                className={INPUT_CLASS}
              >
                <option value="PUBLISHED">PUBLISHED (Live on /team)</option>
                <option value="DRAFT">Draft (review before publish)</option>
                <option value="ARCHIVED">ARCHIVED (Hidden)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
                Display Order
              </label>
              <input
                type="number"
                min={0}
                value={draft.sortOrder}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, sortOrder: Number(e.target.value || 0) }))
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
              Professional Biography * (min 10 chars)
            </label>
            <textarea
              required
              rows={4}
              value={draft.bio}
              placeholder="Summarize verified engineering or creative studio impact..."
              onChange={(e) => setDraft((prev) => ({ ...prev, bio: e.target.value }))}
              className={INPUT_CLASS}
            />
          </div>

          {/* Technical Skills Tag Builder */}
          <div>
            <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
              Technical Skills &amp; Expertise
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                type="text"
                value={skillInput}
                placeholder="Type skills (e.g. TypeScript, Next.js, PostgreSQL) and click Add"
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkillsFromInput();
                  }
                }}
                className={`${INPUT_CLASS} mt-0`}
              />
              <button
                type="button"
                onClick={addSkillsFromInput}
                className="shrink-0 rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold hover:bg-[var(--bg-surface-hover)]"
              >
                Add
              </button>
            </div>
            {draft.capabilities.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {draft.capabilities.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
                  >
                    {skill}
                    <button
                      type="button"
                      aria-label={`Remove ${skill}`}
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          capabilities: prev.capabilities.filter((s) => s !== skill),
                        }))
                      }
                      className="text-[var(--text-muted)] hover:text-red-400"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Social & Professional Links Repeater */}
          <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/40 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--text-primary)]">
                LinkedIn, GitHub &amp; Portfolio Links
              </span>
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    socialLinks: [...prev.socialLinks, { label: "GitHub", url: "" }],
                  }))
                }
                className="inline-flex items-center gap-1 rounded border border-[var(--border-medium)] px-2 py-1 text-[11px] font-medium hover:bg-[var(--bg-surface-hover)]"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                Add Link
              </button>
            </div>

            {draft.socialLinks.map((link, idx) => (
              <div key={idx} className="grid gap-2 sm:grid-cols-[140px_1fr_auto]">
                <input
                  type="text"
                  value={link.label}
                  placeholder="LinkedIn"
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      socialLinks: prev.socialLinks.map((item, i) =>
                        i === idx ? { ...item, label: e.target.value } : item,
                      ),
                    }))
                  }
                  className={INPUT_CLASS}
                />
                <input
                  type="url"
                  value={link.url}
                  placeholder="https://www.linkedin.com/in/..."
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      socialLinks: prev.socialLinks.map((item, i) =>
                        i === idx ? { ...item, url: e.target.value } : item,
                      ),
                    }))
                  }
                  className={INPUT_CLASS}
                />
                <button
                  type="button"
                  aria-label="Remove link"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      socialLinks: prev.socialLinks.filter((_, i) => i !== idx),
                    }))
                  }
                  className="mt-1 rounded-lg border border-red-500/30 p-2 text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          {/* Work Experience Repeater */}
          <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/40 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--text-primary)]">Work Experience</span>
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    experience: [
                      ...prev.experience,
                      { company: "Veyomint", role: "", location: "", period: "", highlightsText: "" },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 rounded border border-[var(--border-medium)] px-2 py-1 text-[11px] font-medium hover:bg-[var(--bg-surface-hover)]"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                Add Experience
              </button>
            </div>

            {draft.experience.map((exp, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                    Experience #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        experience: prev.experience.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-[11px] text-red-400 hover:underline"
                  >
                    Remove
                  </button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={exp.company}
                    placeholder="Company *"
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        experience: prev.experience.map((row, i) =>
                          i === idx ? { ...row, company: e.target.value } : row,
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={exp.role}
                    placeholder="Role *"
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        experience: prev.experience.map((row, i) =>
                          i === idx ? { ...row, role: e.target.value } : row,
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={exp.period}
                    placeholder="Period * (e.g. Jan 2026 – Present)"
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        experience: prev.experience.map((row, i) =>
                          i === idx ? { ...row, period: e.target.value } : row,
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={exp.location}
                    placeholder="Location (Optional)"
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        experience: prev.experience.map((row, i) =>
                          i === idx ? { ...row, location: e.target.value } : row,
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <textarea
                  rows={2}
                  value={exp.highlightsText}
                  placeholder="Highlights (one bullet per line)"
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      experience: prev.experience.map((row, i) =>
                        i === idx ? { ...row, highlightsText: e.target.value } : row,
                      ),
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
            ))}
          </div>

          {/* Projects & Achievements Repeater */}
          <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/40 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--text-primary)]">
                Projects &amp; Achievements
              </span>
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    achievements: [
                      ...prev.achievements,
                      { title: "", subtitle: "", metric: "", url: "" },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 rounded border border-[var(--border-medium)] px-2 py-1 text-[11px] font-medium hover:bg-[var(--bg-surface-hover)]"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                Add Achievement
              </button>
            </div>

            {draft.achievements.map((item, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                    Achievement #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        achievements: prev.achievements.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-[11px] text-red-400 hover:underline"
                  >
                    Remove
                  </button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={item.title}
                    placeholder="Project or Achievement Title *"
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        achievements: prev.achievements.map((row, i) =>
                          i === idx ? { ...row, title: e.target.value } : row,
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={item.subtitle}
                    placeholder="Subtitle / Role"
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        achievements: prev.achievements.map((row, i) =>
                          i === idx ? { ...row, subtitle: e.target.value } : row,
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={item.metric}
                    placeholder="Impact / Metric (Optional)"
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        achievements: prev.achievements.map((row, i) =>
                          i === idx ? { ...row, metric: e.target.value } : row,
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                  <input
                    type="url"
                    value={item.url}
                    placeholder="https://... Reference URL (Optional)"
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        achievements: prev.achievements.map((row, i) =>
                          i === idx ? { ...row, url: e.target.value } : row,
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[var(--accent-creative)] px-5 py-2.5 text-xs font-semibold text-[var(--text-inverse)] transition hover:opacity-90 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Save Profile Changes"
                  : "Create Team Profile"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
