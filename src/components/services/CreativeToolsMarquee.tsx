"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import {
  CREATIVE_ANIMATION_SKILLS,
  CREATIVE_SOFTWARE_TOOLS,
} from "@/modules/creative/creative-tools.data";

type Props = {
  attached?: boolean;
};

export function CreativeToolsMarquee({ attached = true }: Props) {
  const [paused, setPaused] = useState(false);
  const toggle = useCallback(() => setPaused((p) => !p), []);

  const shellClass = attached
    ? "overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] scroll-mt-24"
    : "mx-auto max-w-7xl scroll-mt-24 border-t border-[var(--border-subtle)] px-4 py-14 sm:px-6 sm:py-20 lg:px-8";

  return (
    <section id="tools" aria-labelledby={attached ? "creative-tools-label" : "creative-tools-heading"} className={shellClass}>
      {!attached ? (
        <header className="max-w-3xl">
          <p className="font-[var(--font-jetbrains-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
            Production stack
          </p>
          <h2
            id="creative-tools-heading"
            className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl"
          >
            Tools &amp; skills behind the animation
          </h2>
        </header>
      ) : null}

      <div className={`creative-marquee-stage ${attached ? "" : "mt-8"} ${paused ? "creative-marquee-paused" : ""}`}>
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
            id="creative-tools-label"
            className="shrink-0 text-sm text-[var(--text-muted)] sm:max-w-[11rem] sm:border-r sm:border-[var(--border-subtle)] sm:pr-6"
          >
            Software we use
          </p>
          <SoftwareBelt />
        </div>

        <div className="flex flex-col gap-3 border-t border-[var(--border-subtle)] px-4 py-4 sm:flex-row sm:items-center sm:gap-6 sm:px-6">
          <p className="shrink-0 text-sm text-[var(--text-muted)] sm:max-w-[11rem] sm:border-r sm:border-[var(--border-subtle)] sm:pr-6">
            Animation craft
          </p>
          <SkillsBelt />
        </div>
      </div>
    </section>
  );
}

function SoftwareBelt() {
  return (
    <>
      <div className="creative-marquee-mask min-w-0 flex-1 overflow-hidden">
        <div className="creative-marquee-track--software flex w-max gap-10" aria-hidden="true">
          {[...CREATIVE_SOFTWARE_TOOLS, ...CREATIVE_SOFTWARE_TOOLS].map((tool, i) => (
            <span key={`${tool.name}-${i}`} className="inline-flex shrink-0 items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5">
                <Image src={tool.iconSrc} alt="" width={28} height={28} className="h-7 w-7 object-contain" />
              </span>
              <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">{tool.name}</span>
            </span>
          ))}
        </div>
      </div>
      <ul className="sr-only">
        {CREATIVE_SOFTWARE_TOOLS.map((t) => (
          <li key={t.name}>{t.name}</li>
        ))}
      </ul>
    </>
  );
}

function SkillsBelt() {
  return (
    <>
      <div className="creative-marquee-mask min-w-0 flex-1 overflow-hidden">
        <div className="creative-marquee-track--skills flex w-max gap-10" aria-hidden="true">
          {[...CREATIVE_ANIMATION_SKILLS, ...CREATIVE_ANIMATION_SKILLS].map((skill, i) => {
            const Icon = skill.icon;
            return (
              <span key={`${skill.label}-${i}`} className="inline-flex shrink-0 items-center gap-3">
                <Icon className="h-5 w-5 text-[var(--text-muted)]" aria-hidden="true" />
                <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">{skill.label}</span>
              </span>
            );
          })}
        </div>
      </div>
      <ul className="sr-only">
        {CREATIVE_ANIMATION_SKILLS.map((s) => (
          <li key={s.label}>{s.label}</li>
        ))}
      </ul>
    </>
  );
}