"use client";

import Image from "next/image";
import { OptimizedImage } from "@/components/shared/OptimizedImage";
import { useCallback, useState } from "react";
import {
  ACADEMY_TOOLS_PLANNED,
  ACADEMY_TOOLS_TAUGHT,
  type AcademyToolItem,
} from "@/modules/academy/academy-tools.data";
import { ACADEMY_VISUALS } from "@/modules/academy/academy.visuals";
import { TechnologyPageSection } from "@/components/services/TechnologyPageSection";

type Props = { attached?: boolean };

function ToolChip({ tool }: { tool: AcademyToolItem }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5">
        {tool.iconSrc ? (
          <Image src={tool.iconSrc} alt="" width={28} height={28} className="h-7 w-7 object-contain" />
        ) : (
          <span className="text-[10px] font-bold text-[var(--text-muted)]" aria-hidden="true">
            {tool.name.slice(0, 2).toUpperCase()}
          </span>
        )}
      </span>
      <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">{tool.name}</span>
    </span>
  );
}

function ToolBelt({
  tools,
  trackClass,
}: {
  tools: readonly AcademyToolItem[];
  trackClass: "academy-marquee-track--taught" | "academy-marquee-track--planned";
}) {
  return (
    <>
      <div className="academy-marquee-mask min-w-0 flex-1 overflow-hidden">
        <div className={`flex w-max gap-10 ${trackClass}`} aria-hidden="true" inert>
          {[...tools, ...tools].map((tool, i) => (
            <ToolChip key={`${tool.id}-${i}`} tool={tool} />
          ))}
        </div>
      </div>
      <ul className="sr-only">
        {tools.map((t) => (
          <li key={t.id}>{t.name}</li>
        ))}
      </ul>
    </>
  );
}

function MarqueeStage({ paused, toggle }: { paused: boolean; toggle: () => void }) {
  return (
    <div className={`academy-marquee-stage ${paused ? "academy-marquee-paused" : ""}`}>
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
        <p className="shrink-0 text-sm font-medium text-[var(--text-secondary)] sm:max-w-[11rem] sm:border-r sm:border-[var(--border-subtle)] sm:pr-6">
          Taught in available courses
        </p>
        <ToolBelt tools={ACADEMY_TOOLS_TAUGHT} trackClass="academy-marquee-track--taught" />
      </div>
      <div className="flex flex-col gap-3 border-t border-[var(--border-subtle)] px-4 py-4 sm:flex-row sm:items-center sm:gap-6 sm:px-6">
        <p className="shrink-0 text-sm font-medium text-[var(--text-secondary)] sm:max-w-[11rem] sm:border-r sm:border-[var(--border-subtle)] sm:pr-6">
          Planned for future courses
        </p>
        <ToolBelt tools={ACADEMY_TOOLS_PLANNED} trackClass="academy-marquee-track--planned" />
      </div>
    </div>
  );
}

export function AcademyToolsMarquee({ attached = false }: Props) {
  const [paused, setPaused] = useState(false);
  const toggle = useCallback(() => setPaused((p) => !p), []);

  if (attached) {
    return (
      <section
        id="tools"
        aria-labelledby="academy-tools-label"
        className="overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]"
      >
        <MarqueeStage paused={paused} toggle={toggle} />
        <p id="academy-tools-label" className="sr-only">
          Tools taught in available Academy courses and planned for future tracks
        </p>
      </section>
    );
  }

  return (
    <section id="tools" className="tech-viewport-bleed border-y border-[var(--border-subtle)] py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <TechnologyPageSection
          id="academy-tools-detail"
          label="Tools"
          title="Tools you&apos;ll learn to work with"
          subtitle="Software in published Animation courses today, and a shortlist for upcoming AI and technology tracks."
          className="border-t-0 py-0"
        >
          <figure className="relative mt-8 aspect-[21/9] max-h-48 w-full overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] sm:max-h-56">
            <OptimizedImage
              src={ACADEMY_VISUALS.toolsDesk}
              alt=""
              imageType="background"
              fill
              sizes="(max-width: 1280px) 100vw, 1152px"
              className="object-cover object-center"
            />
          </figure>
          <div className="mt-6 overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)]">
            <MarqueeStage paused={paused} toggle={toggle} />
          </div>
        </TechnologyPageSection>
      </div>
    </section>
  );
}