import React from "react";
import { VEYOMINT_OFFICIAL_SOCIALS } from "@/lib/social";

export function InstagramIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function LinkedInIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export function SocialIconRow({
  variant = "compact",
  className = "",
}: {
  variant?: "compact" | "pill" | "card";
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {VEYOMINT_OFFICIAL_SOCIALS.map((social) => {
        const Icon = social.id === "instagram" ? InstagramIcon : LinkedInIcon;

        if (variant === "card") {
          return (
            <a
              key={social.id}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Follow Veyomint on ${social.label} (opens in new tab)`}
              className="group flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 px-4 py-3 text-sm transition hover:-translate-y-0.5 hover:border-[var(--border-tech)] hover:bg-[var(--bg-surface-hover)]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--accent-tech-ink)] transition group-hover:border-[var(--border-tech)]">
                <Icon className="h-4 w-4" />
              </span>
              <span>
                <span className="block font-semibold text-[var(--text-primary)]">{social.label}</span>
                <span className="block text-xs text-[var(--text-muted)]">{social.handle}</span>
              </span>
            </a>
          );
        }

        if (variant === "pill") {
          return (
            <a
              key={social.id}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Follow Veyomint on ${social.label} (opens in new tab)`}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-medium)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:-translate-y-0.5 hover:border-[var(--border-tech)] hover:text-[var(--text-primary)]"
            >
              <Icon className="h-3.5 w-3.5 text-[var(--accent-tech-ink)]" />
              <span>{social.label}</span>
            </a>
          );
        }

        return (
          <a
            key={social.id}
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Veyomint on ${social.label} (opens in new tab)`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] transition hover:border-[var(--border-tech)] hover:text-[var(--accent-tech-ink)]"
          >
            <Icon className="h-3.5 w-3.5" />
          </a>
        );
      })}
    </div>
  );
}
