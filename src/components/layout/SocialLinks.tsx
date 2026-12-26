import React, { useId } from "react";
import { VEYOMINT_OFFICIAL_SOCIALS } from "@/lib/social";

/** Instagram glyph in its official gradient. */
export function InstagramIcon({ className = "h-4 w-4" }: { className?: string }) {
  const id = `ig-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="0.3" cy="1.07" r="1.25">
          <stop offset="0" style={{ stopColor: "var(--brand-instagram-1)" }} />
          <stop offset="0.25" style={{ stopColor: "var(--brand-instagram-2)" }} />
          <stop offset="0.5" style={{ stopColor: "var(--brand-instagram-3)" }} />
          <stop offset="0.75" style={{ stopColor: "var(--brand-instagram-4)" }} />
          <stop offset="1" style={{ stopColor: "var(--brand-instagram-5)" }} />
        </radialGradient>
      </defs>
      <rect width="24" height="24" rx="6" fill={`url(#${id})`} />
      <rect
        x="5"
        y="5"
        width="14"
        height="14"
        rx="4"
        fill="none"
        strokeWidth="1.8"
        style={{ stroke: "var(--brand-on-mark)" }}
      />
      <circle cx="12" cy="12" r="3.3" fill="none" strokeWidth="1.8" style={{ stroke: "var(--brand-on-mark)" }} />
      <circle cx="16.4" cy="7.6" r="1.05" style={{ fill: "var(--brand-on-mark)" }} />
    </svg>
  );
}

/** LinkedIn "in" mark on its official blue tile. */
export function LinkedInIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect width="24" height="24" rx="4" style={{ fill: "var(--brand-linkedin)" }} />
      <g style={{ fill: "var(--brand-on-mark)" }}>
        <circle cx="7.2" cy="7.3" r="1.7" />
        <rect x="5.7" y="10" width="3" height="8.5" />
        <path d="M11 10h2.9v1.2c.4-.8 1.5-1.4 2.9-1.4 2.6 0 3.2 1.7 3.2 3.9v4.8h-3v-4.3c0-1-.1-2.2-1.5-2.2s-1.6 1-1.6 2.1v4.4h-3V10z" />
      </g>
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
              <Icon className="h-9 w-9" />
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
              <Icon className="h-4 w-4" />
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
            className="inline-flex h-7 w-7 items-center justify-center rounded-md transition hover:opacity-80"
          >
            <Icon className="h-6 w-6" />
          </a>
        );
      })}
    </div>
  );
}
