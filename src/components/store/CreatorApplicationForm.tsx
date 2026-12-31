"use client";

import Image from "next/image";
import React, { useState } from "react";
import Link from "next/link";
import { ACCOUNT_APPLICATION_STATUS_PATH } from "@/modules/account/account-hub.copy";
import { CheckCircle2 } from "lucide-react";
import { InquiryChannelLink } from "@/components/contact/InquiryChannelLink";

const INPUT_CLASS =
  "mt-1.5 block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)] focus:outline-none";

export function CreatorApplicationForm({
  roleType,
}: {
  roleType: "voice_artist" | "script_writer";
}) {
  const isVoice = roleType === "voice_artist";
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    languages: isVoice ? "Hindi" : "Hindi",
    stylesOrGenres: "",
    expectedRate: "",
    sampleUrl: "",
    portfolioUrl: "",
    bio: "",
    website: "",
  });
  const [avatarSlug, setAvatarSlug] = useState<string | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function onAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/store/creators/avatar", { method: "POST", body });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Could not upload profile photo.");
        return;
      }
      setAvatarSlug(json.data.slug as string);
      setAvatarPreview(json.data.url as string);
    } catch {
      setError("Network error uploading profile photo.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!avatarSlug) {
      setError("Profile photo is required.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/store/creators/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roleType, ...form, avatarMediaSlug: avatarSlug }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to submit application. Please check all fields.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Network error while submitting your application. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (submitted) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] p-6 sm:p-8"
      >
        <div className="flex items-center gap-2 text-[var(--accent-creative-ink)]">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          <h2 className="text-xl font-bold">Application Received!</h2>
        </div>
        <p className="mt-2 text-sm text-[var(--text-primary)]">
          Thank you for applying as a verified{" "}
          <strong>{isVoice ? "Voice-Over Artist" : "Script Writer"}</strong> on Veyomint Creative Store. Our studio team will review your sample and contact you on WhatsApp / Email within 2–3 business days.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href={`${ACCOUNT_APPLICATION_STATUS_PATH}?submitted=${isVoice ? "voice_artist" : "script_writer"}`}
            className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)]"
          >
            View application status
          </Link>
          <Link
            href={isVoice ? "/store/voice-artists" : "/store/script-writers"}
            className="rounded-lg border border-[var(--border-medium)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)]"
          >
            Back to {isVoice ? "Voice Artists" : "Script Writers"}
          </Link>
          <InquiryChannelLink
            channel="whatsapp"
            href="https://wa.me/918815828455"
            className="min-h-10 px-4 py-2 text-xs"
          >
            WhatsApp Studio (+91 88158 28455)
          </InquiryChannelLink>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && (
        <div role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-[var(--text-primary)]">
          {error}
        </div>
      )}

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="creator-website">Website</label>
        <input
          id="creator-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
        />
      </div>

      <div>
        <label htmlFor="creator-avatar" className="block text-xs font-semibold text-[var(--text-secondary)]">
          Profile photo *
        </label>
        <div className="mt-2 flex flex-wrap items-center gap-4">
          <div className="relative h-20 w-20 overflow-hidden rounded-full border border-[var(--border-medium)] bg-[var(--bg-subtle)]">
            {avatarPreview ? (
              <Image src={avatarPreview} alt="" fill className="object-cover" sizes="80px" unoptimized />
            ) : (
              <span className="flex h-full items-center justify-center text-[10px] text-[var(--text-muted)]">No photo</span>
            )}
          </div>
          <input
            id="creator-avatar"
            name="avatar"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            required={!avatarSlug}
            onChange={(e) => void onAvatarChange(e)}
            className="max-w-xs text-xs text-[var(--text-secondary)] file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--bg-subtle)] file:px-3 file:py-2 file:text-xs file:font-semibold"
          />
        </div>
        <p className="mt-1 text-[11px] text-[var(--text-muted)]">PNG, JPEG or WebP · max 512 KB · shown on your public card after approval.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="creator-name" className="block text-xs font-semibold text-[var(--text-secondary)]">
            Full Name *
          </label>
          <input
            id="creator-name"
            name="name"
            required
            minLength={2}
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="Your full name"
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="creator-phone" className="block text-xs font-semibold text-[var(--text-secondary)]">
            WhatsApp / Phone *
          </label>
          <input
            id="creator-phone"
            name="phone"
            type="tel"
            required
            minLength={8}
            value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            placeholder="+91 98765 43210"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="creator-email" className="block text-xs font-semibold text-[var(--text-secondary)]">
            Email Address *
          </label>
          <input
            id="creator-email"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            placeholder="you@example.com"
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="creator-rate" className="block text-xs font-semibold text-[var(--text-secondary)]">
            {isVoice ? "Expected Rate (per minute) *" : "Expected Rate (per script) *"}
          </label>
          <input
            id="creator-rate"
            name="expectedRate"
            required
            value={form.expectedRate}
            onChange={(e) => setForm((p) => ({ ...p, expectedRate: e.target.value }))}
            placeholder={isVoice ? "e.g., ₹250 / min" : "e.g., ₹1,500 / 3000-word script"}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="creator-languages" className="block text-xs font-semibold text-[var(--text-secondary)]">
            Languages *
          </label>
          <input
            id="creator-languages"
            name="languages"
            required
            value={form.languages}
            onChange={(e) => setForm((p) => ({ ...p, languages: e.target.value }))}
            placeholder="Hindi, English, Bhojpuri..."
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="creator-styles" className="block text-xs font-semibold text-[var(--text-secondary)]">
            {isVoice ? "Voice Style / Tone *" : "Script Genres / Niche *"}
          </label>
          <input
            id="creator-styles"
            name="stylesOrGenres"
            required
            value={form.stylesOrGenres}
            onChange={(e) => setForm((p) => ({ ...p, stylesOrGenres: e.target.value }))}
            placeholder={isVoice ? "Horror, Deep Narration, Kids, Moral" : "Horror Suspense, Moral Stories, Mythological"}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div>
        <label htmlFor="creator-sample" className="block text-xs font-semibold text-[var(--text-secondary)]">
          {isVoice ? "Sample Audio / Reel URL (Drive, YouTube, SoundCloud) *" : "Sample Script URL (Google Docs, Drive PDF) *"}
        </label>
        <input
          id="creator-sample"
          name="sampleUrl"
          type="url"
          required
          value={form.sampleUrl}
          onChange={(e) => setForm((p) => ({ ...p, sampleUrl: e.target.value }))}
          placeholder="https://drive.google.com/..."
          className={INPUT_CLASS}
        />
      </div>

      <div>
        <label htmlFor="creator-portfolio" className="block text-xs font-semibold text-[var(--text-secondary)]">
          YouTube Channel / Portfolio Link <span className="text-[var(--text-muted)]">(Optional)</span>
        </label>
        <input
          id="creator-portfolio"
          name="portfolioUrl"
          type="url"
          value={form.portfolioUrl}
          onChange={(e) => setForm((p) => ({ ...p, portfolioUrl: e.target.value }))}
          placeholder="https://youtube.com/@yourchannel"
          className={INPUT_CLASS}
        />
      </div>

      <div>
        <label htmlFor="creator-bio" className="block text-xs font-semibold text-[var(--text-secondary)]">
          {isVoice
            ? "Experience, Studio Mic / Equipment & Turnaround *"
            : "Writing Experience, Word Count & Turnaround *"}
        </label>
        <textarea
          id="creator-bio"
          name="bio"
          rows={4}
          required
          minLength={10}
          value={form.bio}
          onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
          placeholder={
            isVoice
              ? "Share your microphone setup, past channels/projects, and usual delivery time..."
              : "Share your writing experience, typical word count, and turnaround time..."
          }
          className={INPUT_CLASS}
        />
      </div>

      <button
        type="submit"
        disabled={busy}
        className="flex h-11 w-full items-center justify-center rounded-lg bg-[var(--accent-creative)] px-5 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90 disabled:opacity-50"
      >
        {busy
          ? "Submitting application..."
          : isVoice
            ? "Submit Voice Artist Application"
            : "Submit Script Writer Application"}
      </button>
    </form>
  );
}
