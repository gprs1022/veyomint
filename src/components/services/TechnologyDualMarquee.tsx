"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import {
  TECHNOLOGY_AI_PILLS,
  TECHNOLOGY_ENGINEERING_PILLS,
  type TechnologyMarqueeItem,
} from "@/modules/technology/technology-stack.data";

type Props = {
  /** Sits flush under the hero (reference layout). */
  attached?: boolean;
};

function MarqueeTrack({
  items,
  trackClass,
}: {
  items: TechnologyMarqueeItem[];
  trackClass: "tech-marquee-track--engineering" | "tech-marquee-track--ai";
}) {
  const belt = [...items, ...items];
  return (
    <>
      <div className="tech-marquee-mask min-w-0 flex-1 overflow-hidden">
        <div className={`flex w-max gap-10 ${trackClass}`} aria-hidden="true">
          {belt.map((item, i) => (
            <span key={`${item.name}-${i}`} className="inline-flex shrink-0 items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5">
                <Image
                  src={item.iconSrc}
                  alt=""
                  width={28}
                  height={28}
                  className="h-7 w-7 object-contain opacity-90"
                />
              </span>
              <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">{item.name}</span>
            </span>
          ))}
        </div>
      </div>
      <ul className="sr-only">
        {items.map((item) => (
          <li key={item.name}>{item.name}</li>
        ))}
      </ul>
    </>
  );
}

export function TechnologyDualMarquee({ attached = true }: Props) {
  const [paused, setPaused] = useState(false);
  const toggle = useCallback(() => setPaused((p) => !p), []);

  const shellClass = attached
    ? "overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    : "mx-auto max-w-7xl border-t border-[var(--border-subtle)] px-4 py-14 sm:px-6 sm:py-20 lg:px-8";

  return (
    <section
      id="tech-stack"
      aria-labelledby={attached ? "tech-stack-label" : "tech-stack-heading"}
      className={shellClass}
    >
      {!attached ? (
        <header className="max-w-3xl">
          <p className="font-[var(--font-jetbrains-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
            Stack
          </p>
          <h2
            id="tech-stack-heading"
            className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl"
          >
            Platforms &amp; technologies we build with
          </h2>
        </header>
      ) : null}

      <div className={`tech-marquee-stage ${attached ? "" : "mt-8"} ${paused ? "tech-marquee-paused" : ""}`}>
        <div className="flex items-center justify-end border-b border-[var(--border-subtle)] px-3 py-1">
          <button
            type="button"
            onClick={toggle}
            aria-pressed={paused}
            className="min-h-9 rounded-md px-2 text-[10px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
          >
            {paused ? "Resume" : "Pause motion"}
          </button>
        </div>

        <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:gap-6 sm:px-6">
          <p
            id="tech-stack-label"
            className="shrink-0 text-sm text-[var(--text-muted)] sm:max-w-[11rem] sm:border-r sm:border-[var(--border-subtle)] sm:pr-6"
          >
            Software engineering
          </p>
          <MarqueeTrack items={TECHNOLOGY_ENGINEERING_PILLS} trackClass="tech-marquee-track--engineering" />
        </div>

        <div className="flex flex-col gap-3 border-t border-[var(--border-subtle)] px-4 py-4 sm:flex-row sm:items-center sm:gap-6 sm:px-6">
          <p className="shrink-0 text-sm text-[var(--text-muted)] sm:max-w-[11rem] sm:border-r sm:border-[var(--border-subtle)] sm:pr-6">
            AI &amp; prompt engineering
          </p>
          <MarqueeTrack items={TECHNOLOGY_AI_PILLS} trackClass="tech-marquee-track--ai" />
        </div>
      </div>
    </section>
  );
}