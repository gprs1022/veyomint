"use client";

import Image from "next/image";
import { Upload } from "lucide-react";
import { useCallback, useId, useState } from "react";
import type { AdminMediaFolderKey } from "@/lib/admin-media-folders";
import { getImageKitPublicConfig } from "@/lib/imagekit/config";
import { toSafeAssetUrl } from "@/lib/url";

const INPUT_CLASS =
  "mt-1 block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)] focus:outline-none";

export function AdminImageUrlField({
  id: idProp,
  label,
  value,
  onChange,
  folder,
  placeholder = "Or paste /path or https://… URL",
  hint,
  onUploadMessage,
  onUploadError,
  compactPreview,
}: {
  id?: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  folder: AdminMediaFolderKey;
  placeholder?: string;
  hint?: string;
  onUploadMessage?: (message: string) => void;
  onUploadError?: (message: string) => void;
  compactPreview?: boolean;
}) {
  const generatedId = useId();
  const fieldId = idProp ?? generatedId;
  const [uploading, setUploading] = useState(false);
  const maxLabel = getImageKitPublicConfig().enabled ? "4 MB" : "512 KB";
  const safePreview = toSafeAssetUrl(value);

  const handleUpload = useCallback(
    async (file: File) => {
      setUploading(true);
      try {
        const body = new FormData();
        body.append("file", file);
        body.append("folder", folder);
        const res = await fetch("/api/admin/media", { method: "POST", body });
        const json = await res.json();
        if (!res.ok || !json.ok) {
          const msg =
            json?.error?.message ??
            `Upload failed (PNG/JPEG/WebP, max ${maxLabel}).`;
          onUploadError?.(msg);
          return;
        }
        onChange(String(json.data.url));
        onUploadMessage?.(
          `Uploaded "${json.data.filename ?? "image"}". Save the form to persist.`,
        );
      } catch {
        onUploadError?.("Network error uploading image.");
      } finally {
        setUploading(false);
      }
    },
    [folder, maxLabel, onChange, onUploadError, onUploadMessage],
  );

  return (
    <div className="space-y-2">
      <label htmlFor={fieldId} className="block text-[11px] font-medium text-[var(--text-secondary)]">
        {label}
      </label>
      <div
        className={`flex flex-col gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 p-3 ${
          compactPreview ? "" : "sm:flex-row sm:items-center"
        }`}
      >
        {safePreview ? (
          <div
            className={`relative shrink-0 overflow-hidden rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] ${
              compactPreview ? "h-12 w-12" : "h-16 w-16"
            }`}
          >
            <Image
              src={safePreview}
              alt=""
              fill
              sizes={compactPreview ? "48px" : "64px"}
              unoptimized={
                safePreview.startsWith("http") || safePreview.startsWith("/api/media/")
              }
              className="object-cover"
            />
          </div>
        ) : null}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-surface-hover)]">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              {uploading ? "Uploading…" : `Upload (≤ ${maxLabel})`}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={uploading}
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) void handleUpload(file);
                }}
              />
            </label>
            {value ? (
              <button
                type="button"
                onClick={() => onChange("")}
                className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                Clear
              </button>
            ) : null}
          </div>
          <input
            id={fieldId}
            type="text"
            value={value}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
            className={INPUT_CLASS}
          />
          {hint ? <p className="text-[10px] text-[var(--text-muted)]">{hint}</p> : null}
        </div>
      </div>
    </div>
  );
}