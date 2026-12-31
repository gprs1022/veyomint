"use client";

import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CMS_COLLECTIONS, type CmsCollectionConfig } from "@/components/admin/cms-schemas";
import { CmsCollectionEditor } from "@/components/admin/CmsCollectionEditor";
import { MarketingTrustManager } from "@/components/admin/MarketingTrustManager";
import { CreatorProfilesPanel, type CreatorApplicationRow } from "@/components/admin/CreatorProfilesPanel";
import { TeamProfileManager } from "@/components/admin/TeamProfileManager";
import type { BrandSettingsData, ContactSettingsData, MarketingTrustData } from "@/modules/cms/cms.types";

type CmsTab =
  | "inquiries"
  | "creatorProfiles"
  | CmsCollectionConfig["id"]
  | "team"
  | "settings"
  | "marketing";

interface InquiryRow {
  id: string;
  name: string;
  email: string;
  inquiryType: string;
  message: string;
  status: "NEW" | "IN_REVIEW" | "REPLIED" | "ARCHIVED";
  adminNotes: string | null;
  createdAt: string;
}

type InquiryDraft = {
  status: InquiryRow["status"];
  adminNotes: string;
};

function inquiryDraftsFromRows(rows: InquiryRow[]): Record<string, InquiryDraft> {
  return Object.fromEntries(
    rows.map((inq) => [
      inq.id,
      { status: inq.status, adminNotes: inq.adminNotes ?? "" },
    ]),
  );
}

interface JobApplicationRow {
  id: string;
  applicantName: string;
  applicantEmail: string;
  portfolioUrl: string;
  message: string | null;
  status: string;
  createdAt: string;
  job: { title: string; slug: string };
}

const INPUT_CLASS =
  "mt-1 block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]";

const TABS: Array<{ id: CmsTab; label: string }> = [
  { id: "inquiries", label: "Contact inquiries" },
  { id: "creatorProfiles", label: "Creator profiles" },
  { id: "services", label: "Services" },
  { id: "products", label: "Products & Privacy" },
  { id: "projects", label: "Portfolio" },
  { id: "blog", label: "Blog" },
  { id: "team", label: "Team" },
  { id: "careers", label: "Careers" },
  { id: "faqs", label: "FAQs" },
  { id: "marketing", label: "Logos & Trust" },
  { id: "settings", label: "Site Settings" },
];

export function AdminCmsClient({
  inquiries,
  creatorApplications,
  jobApplications,
  initialSettings,
  counts,
}: {
  inquiries: InquiryRow[];
  creatorApplications: CreatorApplicationRow[];
  jobApplications: JobApplicationRow[];
  initialSettings: {
    brand: BrandSettingsData;
    contact: ContactSettingsData;
    marketingTrust: MarketingTrustData;
  };
  counts: {
    services: number;
    products: number;
    projects: number;
    blogPosts: number;
    teamMembers: number;
    jobs: number;
    faqs: number;
  };
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<CmsTab>("inquiries");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [brandJson, setBrandJson] = useState(() =>
    JSON.stringify(initialSettings.brand, null, 2),
  );
  const [contactSettings, setContactSettings] = useState<ContactSettingsData>(
    initialSettings.contact,
  );
  const [savingSettings, setSavingSettings] = useState(false);
  const [inquiryDrafts, setInquiryDrafts] = useState<Record<string, InquiryDraft>>(() =>
    inquiryDraftsFromRows(inquiries),
  );

  useEffect(() => {
    setInquiryDrafts(inquiryDraftsFromRows(inquiries));
  }, [inquiries]);

  const handleSuccess = useCallback((msg: string) => {
    setError(null);
    setFeedback(msg);
  }, []);

  const handleError = useCallback((msg: string) => {
    setFeedback(null);
    setError(msg);
  }, []);

  async function updateInquiry(
    id: string,
    patch: { status: InquiryRow["status"]; adminNotes?: string | null },
  ) {
    setFeedback(null);
    setError(null);
    const res = await fetch(`/api/admin/inquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      setError("Failed to update inquiry.");
      return;
    }
    setFeedback("Inquiry saved.");
    router.refresh();
  }

  async function saveContactSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "contact", value: contactSettings }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Failed to update contact settings.");
        return;
      }
      setFeedback("Contact settings saved and public cache revalidated.");
      router.refresh();
    } catch {
      setError("Network error updating contact settings.");
    } finally {
      setSavingSettings(false);
    }
  }

  async function saveBrandSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setFeedback(null);
    setError(null);
    try {
      const parsedBrand = JSON.parse(brandJson) as Record<string, unknown>;
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "brand", value: parsedBrand }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Failed to update brand settings.");
        return;
      }
      setFeedback("Brand settings saved and public cache revalidated.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid JSON in brand settings.");
    } finally {
      setSavingSettings(false);
    }
  }

  const statTiles: Array<{ label: string; count: number; tab: CmsTab }> = [
    { label: "Services", count: counts.services, tab: "services" },
    { label: "Products", count: counts.products, tab: "products" },
    { label: "Projects", count: counts.projects, tab: "projects" },
    { label: "Blog", count: counts.blogPosts, tab: "blog" },
    { label: "Team", count: counts.teamMembers, tab: "team" },
    { label: "Careers", count: counts.jobs, tab: "careers" },
    { label: "FAQs", count: counts.faqs, tab: "faqs" },
  ];

  return (
    <div className="space-y-6">
      <p className="text-xs text-[var(--text-muted)]">
        Platform accounts (roles, suspend, force logout):{" "}
        <Link
          href="/super-admin/users"
          className="font-semibold text-[var(--accent-creative-ink)] hover:underline"
        >
          User management (Super Admin)
        </Link>
      </p>
      {feedback && (
        <div
          role="status"
          className="rounded-xl border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] p-3 text-sm text-[var(--accent-creative-ink)]"
        >
          {feedback}
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-[var(--text-primary)]"
        >
          {error}
        </div>
      )}

      <div className="grid gap-3 grid-cols-2 sm:grid-cols-4 lg:grid-cols-7">
        {statTiles.map((tile) => (
          <button
            key={tile.label}
            type="button"
            onClick={() => setActiveTab(tile.tab)}
            className={`rounded-xl border p-3.5 text-left transition ${
              activeTab === tile.tab
                ? "border-[var(--border-tech)] bg-[var(--accent-tech-bg)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-medium)]"
            }`}
          >
            <p className="text-[11px] uppercase text-[var(--text-muted)]">{tile.label}</p>
            <p className="mt-1 font-[var(--font-jetbrains-mono)] text-xl font-bold">
              {tile.count}
            </p>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setFeedback(null);
              setError(null);
              setActiveTab(tab.id);
            }}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === tab.id
                ? "bg-[var(--accent-creative)] text-[var(--text-inverse)]"
                : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "inquiries" ? (
        <div className="space-y-6">
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-lg font-bold">Contact Inquiries Queue</h2>
            {inquiries.length === 0 ? (
              <p className="mt-3 text-xs text-[var(--text-muted)]">No contact inquiries yet.</p>
            ) : (
              <div className="mt-4 space-y-3 text-xs">
                {inquiries.map((inq) => {
                  const draft = inquiryDrafts[inq.id] ?? {
                    status: inq.status,
                    adminNotes: inq.adminNotes ?? "",
                  };
                  const statusId = `inquiry-status-${inq.id}`;
                  const notesId = `inquiry-notes-${inq.id}`;
                  return (
                  <div
                    key={inq.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span>
                        <strong>{inq.name}</strong> ({inq.email}) • {inq.inquiryType}
                      </span>
                      <select
                        id={statusId}
                        aria-label={`Status for ${inq.name}`}
                        value={draft.status}
                        onChange={(e) =>
                          setInquiryDrafts((prev) => ({
                            ...prev,
                            [inq.id]: {
                              ...draft,
                              status: e.target.value as InquiryRow["status"],
                            },
                          }))
                        }
                        className="rounded border border-[var(--border-medium)] bg-[var(--bg-surface)] px-2 py-1 text-xs"
                      >
                        <option value="NEW">NEW</option>
                        <option value="IN_REVIEW">IN_REVIEW</option>
                        <option value="REPLIED">REPLIED</option>
                        <option value="ARCHIVED">ARCHIVED</option>
                      </select>
                    </div>
                    <p className="mt-2 text-[var(--text-secondary)]">{inq.message}</p>
                    <label htmlFor={notesId} className="mt-3 block text-[11px] font-medium text-[var(--text-secondary)]">
                      Internal notes
                      <textarea
                        id={notesId}
                        rows={2}
                        value={draft.adminNotes}
                        onChange={(e) =>
                          setInquiryDrafts((prev) => ({
                            ...prev,
                            [inq.id]: { ...draft, adminNotes: e.target.value },
                          }))
                        }
                        className={`${INPUT_CLASS} mt-1`}
                        placeholder="Optional — visible only in admin"
                      />
                    </label>
                    <button
                      type="button"
                      className="mt-2 rounded-lg border border-[var(--border-medium)] px-3 py-1 text-xs font-semibold hover:bg-[var(--bg-surface-hover)]"
                      onClick={() => {
                        void updateInquiry(inq.id, {
                          status: draft.status,
                          adminNotes: draft.adminNotes.trim() ? draft.adminNotes.trim() : null,
                        });
                      }}
                    >
                      Save inquiry
                    </button>
                  </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-lg font-bold">Recent Job Applications</h2>
            {jobApplications.length === 0 ? (
              <p className="mt-3 text-xs text-[var(--text-muted)]">No job applications submitted yet.</p>
            ) : (
              <div className="mt-4 space-y-3 text-xs">
                {jobApplications.map((app) => (
                  <div
                    key={app.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span>
                        <strong>{app.applicantName}</strong> ({app.applicantEmail}) →{" "}
                        <span className="text-[var(--accent-tech-ink)]">{app.job.title}</span>
                      </span>
                      <span className="rounded border border-[var(--border-medium)] px-2 py-0.5 text-[11px]">
                        {app.status}
                      </span>
                    </div>
                    {app.message && (
                      <p className="mt-2 text-[var(--text-secondary)]">{app.message}</p>
                    )}
                    {app.portfolioUrl && (
                      <a
                        href={app.portfolioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-block text-[var(--accent-tech-ink)] hover:underline"
                      >
                        Portfolio Link →
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : activeTab === "creatorProfiles" ? (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h2 className="text-lg font-bold">Creator profile applications</h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Publish once to list on{" "}
            <a href="/store/creators" className="text-[var(--accent-creative-ink)] underline">
              /store/creators
            </a>
            . Phone and email stay off the public card.
          </p>
          <CreatorProfilesPanel applications={creatorApplications} />
        </section>
      ) : activeTab === "marketing" ? (
        <MarketingTrustManager
          initial={initialSettings.marketingTrust}
          onSuccess={handleSuccess}
          onError={handleError}
        />
      ) : activeTab === "settings" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-base font-bold">Contact &amp; WhatsApp Settings</h2>
            <form onSubmit={saveContactSettings} className="mt-4 space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
                  Business Email
                </label>
                <input
                  type="email"
                  required
                  value={contactSettings.businessEmail}
                  onChange={(e) =>
                    setContactSettings((prev) => ({ ...prev, businessEmail: e.target.value }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
                  WhatsApp International Number (digits only)
                </label>
                <input
                  type="text"
                  required
                  value={contactSettings.whatsappNumberInternational}
                  onChange={(e) =>
                    setContactSettings((prev) => ({
                      ...prev,
                      whatsappNumberInternational: e.target.value,
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
                  WhatsApp Display Number
                </label>
                <input
                  type="text"
                  required
                  value={contactSettings.whatsappDisplayNumber}
                  onChange={(e) =>
                    setContactSettings((prev) => ({
                      ...prev,
                      whatsappDisplayNumber: e.target.value,
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <button
                type="submit"
                disabled={savingSettings}
                className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] disabled:opacity-50"
              >
                {savingSettings ? "Saving..." : "Save Contact Settings"}
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-base font-bold">Brand &amp; Social Settings (JSON)</h2>
            <form onSubmit={saveBrandSettings} className="mt-4 space-y-3">
              <textarea
                rows={12}
                value={brandJson}
                onChange={(e) => setBrandJson(e.target.value)}
                className={`${INPUT_CLASS} font-[var(--font-jetbrains-mono)] text-[11px]`}
              />
              <button
                type="submit"
                disabled={savingSettings}
                className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] disabled:opacity-50"
              >
                {savingSettings ? "Saving..." : "Save Brand Settings"}
              </button>
            </form>
          </section>
        </div>
      ) : activeTab === "team" ? (
        <TeamProfileManager onSuccess={handleSuccess} onError={handleError} />
      ) : (
        <CmsCollectionEditor
          config={CMS_COLLECTIONS[activeTab as CmsCollectionConfig["id"]]}
          onSuccess={handleSuccess}
          onError={handleError}
        />
      )}
    </div>
  );
}
