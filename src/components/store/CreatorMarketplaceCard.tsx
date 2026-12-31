"use client";

import { OptimizedImage } from "@/components/shared/OptimizedImage";
import Link from "next/link";
import { useState } from "react";
import { BadgeCheck } from "lucide-react";
import { MailChannelIcon, WhatsAppIcon } from "@/components/contact/ContactChannelIcons";
import { VEYOMINT_CONTACT_EMAIL } from "@/lib/contact-email";
import type { MarketplaceCreator } from "@/modules/store/creators-marketplace";

const CREATOR_STUDIO_WHATSAPP = "https://wa.me/918815828455";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function buildWhatsAppHref(creator: MarketplaceCreator) {
  const text = `Hi Veyomint, I'd like to book ${creator.name} (${creator.roleLabel}).`;
  return `${CREATOR_STUDIO_WHATSAPP}?text=${encodeURIComponent(text)}`;
}

function buildMailtoHref(creator: MarketplaceCreator) {
  const subject = `Hire request: ${creator.name}`;
  const body = `Creator: ${creator.name}\nRole: ${creator.roleLabel}\nSlug: ${creator.slug}\n\nProject details:\n`;
  return `mailto:${VEYOMINT_CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function CreatorMarketplaceCard({ creator }: { creator: MarketplaceCreator }) {
  const [channel, setChannel] = useState<"whatsapp" | "email">("whatsapp");
  const contactHref = channel === "whatsapp" ? buildWhatsAppHref(creator) : buildMailtoHref(creator);

  return (
    <article className="flex h-full min-w-0 flex-col rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
      <div className="flex gap-2.5">
        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
          {creator.avatarUrl ? (
            <OptimizedImage
              src={creator.avatarUrl}
              alt=""
              imageType="testimonial"
              fill
              className="object-cover"
              sizes="40px"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-[10px] font-semibold text-[var(--text-primary)]">
              {initials(creator.name)}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className="text-sm font-semibold tracking-[-0.02em] text-[var(--text-primary)]">{creator.name}</h2>
            {creator.verified ? (
              <span className="inline-flex items-center gap-0.5 rounded-full border border-[color-mix(in_srgb,var(--accent-creative)_35%,var(--border-subtle))] bg-[var(--accent-creative-bg)] px-1.5 py-px text-[9px] font-semibold text-[var(--accent-creative-ink)]">
                <BadgeCheck className="h-2.5 w-2.5" aria-hidden="true" />
                Verified
              </span>
            ) : null}
          </div>
          <p className="text-[11px] text-[var(--accent-creative-ink)]">{creator.roleLabel}</p>
          <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-[var(--text-secondary)]">{creator.niche}</p>
        </div>
      </div>

      <dl className="mt-2 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-[var(--border-subtle)] bg-[var(--border-subtle)] text-[10px]">
        <div className="bg-[var(--bg-canvas)] px-2 py-1.5">
          <dt className="font-[var(--font-jetbrains-mono)] text-[9px] tracking-wide text-[var(--text-muted)] uppercase">Rate</dt>
          <dd className="mt-0.5 font-semibold tabular-nums text-[var(--text-primary)]">{creator.rateLabel}</dd>
        </div>
        <div className="bg-[var(--bg-canvas)] px-2 py-1.5">
          <dt className="font-[var(--font-jetbrains-mono)] text-[9px] tracking-wide text-[var(--text-muted)] uppercase">
            Turnaround
          </dt>
          <dd className="mt-0.5 line-clamp-2 leading-snug text-[var(--text-secondary)]">{creator.turnaroundLabel}</dd>
        </div>
      </dl>

      <div className="mt-auto border-t border-[var(--border-subtle)] pt-2">
        <div
          className="flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5"
          role="group"
          aria-label="Contact channel"
        >
          <ChannelToggle pressed={channel === "whatsapp"} onClick={() => setChannel("whatsapp")} label="WhatsApp" />
          <ChannelToggle pressed={channel === "email"} onClick={() => setChannel("email")} label="Email" />
        </div>
        <a
          href={contactHref}
          {...(channel === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="mt-1.5 inline-flex min-h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[var(--accent-creative)] px-3 text-[11px] font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
        >
          {channel === "whatsapp" ? (
            <>
              <WhatsAppIcon className="h-3.5 w-3.5 text-[var(--text-inverse)]" />
              +91 88158 28455
            </>
          ) : (
            <>
              <MailChannelIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{VEYOMINT_CONTACT_EMAIL}</span>
            </>
          )}
        </a>
        <Link
          href={creator.hireHref}
          className="mt-1.5 block text-center text-[10px] font-semibold text-[var(--accent-creative-ink)] hover:underline"
        >
          Full hire form →
        </Link>
      </div>
    </article>
  );
}

function ChannelToggle({
  pressed,
  onClick,
  label,
}: {
  pressed: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`flex-1 cursor-pointer rounded-full px-1.5 py-1 text-[10px] font-semibold transition ${
        pressed
          ? "bg-[var(--accent-creative)] text-[var(--text-inverse)]"
          : "text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-secondary)]"
      }`}
    >
      {label}
    </button>
  );
}