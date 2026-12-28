"use client";

import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { Clapperboard, Layers, Mic, PenLine, Scissors, User, Users } from "lucide-react";
import { useCallback, useState } from "react";
import { HOME_TOOLKIT_ITEMS, type HomeToolkitItem } from "@/modules/marketing/home-toolkit.data";

const SKILL_ICONS: Record<string, LucideIcon> = {
  storyboarding: PenLine,
  "character-design": User,
  rigging: Users,
  "lip-sync": Mic,
  compositing: Layers,
  "sound-design": Scissors,
  "motion-graphics": Clapperboard,
};

function toolkitMonogram(name: string): string {
  const [a, b] = name.split(/\s+/).filter(Boolean);
  if (a && b) {
    return (a.charAt(0) + b.charAt(0)).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function ToolkitChip({ item }: { item: HomeToolkitItem }) {
  const SkillIcon = SKILL_ICONS[item.id];

  return (
    <span className="inline-flex shrink-0 items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5">
        {item.iconSrc ? (
          <Image src={item.iconSrc} alt="" width={28} height={28} className="h-7 w-7 object-contain" />
        ) : SkillIcon ? (
          <SkillIcon className="h-5 w-5 text-[var(--text-muted)]" aria-hidden="true" />
        ) : (
          <span className="text-[10px] font-bold text-[var(--text-muted)]" aria-hidden="true">
            {toolkitMonogram(item.name)}
          </span>
        )}
      </span>
      <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)] sm:text-base">{item.name}</span>
    </span>
  );
}

function ToolkitBelt() {
  return (
    <>
      <div className="home-toolkit-marquee-mask min-w-0 flex-1 overflow-hidden">
        <div className="home-toolkit-track flex w-max gap-10" aria-hidden="true" inert>
          {[...HOME_TOOLKIT_ITEMS, ...HOME_TOOLKIT_ITEMS].map((item, i) => (
            <ToolkitChip key={`${item.id}-${i}`} item={item} />
          ))}
        </div>
      </div>
      <ul className="sr-only">
        {HOME_TOOLKIT_ITEMS.map((item) => (
          <li key={item.id}>{item.name}</li>
        ))}
      </ul>
    </>
  );
}

export function HeroToolkitMarquee() {
  const [paused, setPaused] = useState(false);
  const toggle = useCallback(() => setPaused((p) => !p), []);

  return (
    <div
      className={`home-toolkit-marquee-stage border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]/40 ${paused ? "home-toolkit-marquee-paused" : ""}`}
      aria-labelledby="home-toolkit-heading"
    >
      <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:gap-6 sm:px-6">
        <div className="flex shrink-0 items-center justify-between gap-3 sm:block sm:max-w-[8.5rem] sm:border-r sm:border-[var(--border-subtle)] sm:pr-6">
          <p
            id="home-toolkit-heading"
            className="font-[var(--font-jetbrains-mono)] text-[10px] tracking-wider text-[var(--text-muted)] uppercase"
          >
            Our toolkit
          </p>
          <button
            type="button"
            onClick={toggle}
            aria-pressed={paused}
            className="min-h-9 shrink-0 rounded-md px-2 text-[10px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] sm:hidden"
          >
            {paused ? "Resume" : "Pause"}
          </button>
        </div>
        <ToolkitBelt />
        <button
          type="button"
          onClick={toggle}
          aria-pressed={paused}
          className="hidden min-h-9 shrink-0 rounded-md px-2 text-[10px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] sm:block"
        >
          {paused ? "Resume" : "Pause motion"}
        </button>
      </div>
    </div>
  );
}