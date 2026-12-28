"use client";

import type { ReactNode } from "react";
import { ADMIN_ICONS, type AdminIconKey } from "@/components/admin/admin-icons";

export function AdminPageHeader({
  label,
  title,
  description,
  actions,
}: {
  label?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
      <div className="max-w-3xl">
        {label ? (
          <p className="font-[var(--font-jetbrains-mono)] text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
            {label}
          </p>
        ) : null}
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

const STAT_TONES = {
  neutral: "text-[var(--text-primary)]",
  creative: "text-[var(--accent-creative-ink)]",
  tech: "text-[var(--accent-tech-ink)]",
} as const;

export function AdminStatCard({
  label,
  value,
  icon,
  tone = "neutral",
}: {
  label: string;
  value: string;
  icon?: AdminIconKey;
  tone?: keyof typeof STAT_TONES;
}) {
  const Icon = icon ? ADMIN_ICONS[icon] : null;
  return (
    <div className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-medium)]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-medium tracking-wide text-[var(--text-muted)] uppercase">{label}</p>
        {Icon ? (
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
            <Icon className={`h-4 w-4 ${STAT_TONES[tone]}`} aria-hidden="true" />
          </span>
        ) : null}
      </div>
      <p className={`mt-3 font-[var(--font-jetbrains-mono)] text-2xl font-semibold tracking-tight ${STAT_TONES[tone]}`}>
        {value}
      </p>
    </div>
  );
}

export function AdminPanel({
  title,
  description,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 ${className}`}
    >
      <div className="border-b border-[var(--border-subtle)] pb-4">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">{title}</h2>
        {description ? <p className="mt-1 text-xs text-[var(--text-muted)]">{description}</p> : null}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function AdminTabBar<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: readonly { id: T; label: string }[];
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    <div
      role="tablist"
      className="flex flex-wrap gap-2 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1.5"
    >
      {tabs.map((tab) => {
        const selected = tab.id === active;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              selected
                ? "bg-[var(--accent-creative)] text-[var(--text-inverse)]"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export function AdminFeedbackBanner({
  kind,
  message,
}: {
  kind: "success" | "error";
  message: string;
}) {
  const classes =
    kind === "success"
      ? "border-[var(--border-creative)] bg-[var(--accent-creative-bg)] text-[var(--accent-creative-ink)]"
      : "border-red-500/40 bg-red-500/10 text-[var(--text-primary)]";
  return (
    <div role={kind === "error" ? "alert" : "status"} className={`rounded-xl border p-3 text-sm ${classes}`}>
      {message}
    </div>
  );
}

export function AdminStatusBadge({
  children,
  variant = "default",
}: {
  children: ReactNode;
  variant?: "default" | "success" | "warning";
}) {
  const styles =
    variant === "success"
      ? "border-[var(--border-creative)] bg-[var(--accent-creative-bg)] text-[var(--accent-creative-ink)]"
      : variant === "warning"
        ? "border-amber-500/40 bg-amber-500/10 text-amber-200"
        : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]";
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${styles}`}>
      {children}
    </span>
  );
}

export function AdminListRow({
  title,
  meta,
  trailing,
}: {
  title: string;
  meta?: string;
  trailing?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 px-3 py-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-[var(--text-primary)]">{title}</p>
        {meta ? <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">{meta}</p> : null}
      </div>
      {trailing ? <div className="shrink-0">{trailing}</div> : null}
    </div>
  );
}