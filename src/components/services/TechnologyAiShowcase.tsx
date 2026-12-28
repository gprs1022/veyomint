"use client";

import { useState } from "react";
import { TechnologyRoboticBackdrop } from "@/components/services/TechnologyRoboticBackdrop";
import { TechnologyPageSection } from "@/components/services/TechnologyPageSection";
import { TECHNOLOGY_STUDIO_VISUALS } from "@/modules/technology/technology-studio.visuals";

const FLOWS = [
  {
    title: "Document intake",
    manual: "Trigger: PDF in email · Action: manual rename/file · Review: chase missing fields in chat",
    automated:
      "Trigger: PDF ingested · Action: extract + schema validation · Review: low-confidence fields to an operator",
  },
  {
    title: "Lead qualification",
    manual: "Trigger: enquiry email · Action: read and forward · Review: hope the right owner picks it up",
    automated:
      "Trigger: form submit · Action: LLM summarize + intent tags · Review: route to owner with structured context",
  },
  {
    title: "Internal knowledge (RAG)",
    manual: "Trigger: question in chat · Action: search drives by hand · Review: answer may be stale or unsourced",
    automated:
      "Trigger: employee question · Action: embedding search (RAG) over approved docs · Review: cited answer or escalate",
  },
] as const;

export function TechnologyAiShowcase() {
  const [mode, setMode] = useState<"manual" | "automated">("automated");

  return (
    <TechnologyRoboticBackdrop
      imageSrc={TECHNOLOGY_STUDIO_VISUALS.robotComputerVision}
      imagePosition="center 40%"
      intensity="medium"
      gradientDirection="to-left"
      className="tech-viewport-bleed border-y border-[var(--border-subtle)] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <TechnologyPageSection
        id="tech-ai"
        label="AI in practice"
        title="Automate the repeatable steps"
        subtitle="Software engineering meets AI-driven ops — prompt templates, RAG, and guardrails with a human review step."
        className="border-t-0 py-0"
      >
        <p className="mt-4 inline-flex rounded-full border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-surface)_85%,transparent)] px-3 py-1 text-[10px] font-medium tracking-wide text-[var(--text-muted)] uppercase backdrop-blur-sm">
          Illustrative example
        </p>

        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Workflow comparison mode">
          {(["manual", "automated"] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => setMode(value)}
              className="filter-chip min-h-11"
            >
              {value === "manual" ? "Manual" : "Automated"}
            </button>
          ))}
        </div>

        <ul className="mt-8 grid min-w-0 gap-4 lg:grid-cols-3">
          {FLOWS.map((flow) => (
            <li
              key={flow.title}
              className="flex min-w-0 flex-col rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-surface)_88%,transparent)] p-5 backdrop-blur-md"
            >
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{flow.title}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                {mode === "manual" ? flow.manual : flow.automated}
              </p>
              <p className="mt-4 font-[var(--font-jetbrains-mono)] text-[10px] text-[var(--text-muted)] uppercase">
                Human review on exceptions
              </p>
            </li>
          ))}
        </ul>
      </TechnologyPageSection>
      </div>
    </TechnologyRoboticBackdrop>
  );
}