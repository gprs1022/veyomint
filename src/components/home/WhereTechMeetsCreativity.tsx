"use client";

import React, { useState } from "react";
import { OptimizedImage } from "@/components/shared/OptimizedImage";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Clapperboard,
  Code2,
  Cpu,
  GraduationCap,
  Layers,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";

type DivisionId = "technology" | "creative" | "academy";

const DIVISIONS: Array<{
  id: DivisionId;
  index: string;
  name: string;
  headline: string;
  summary: string;
  capabilities: string[];
  ctaLabel: string;
  ctaHref: string;
  accent: "tech" | "creative";
}> = [
  {
    id: "technology",
    index: "01",
    name: "Veyomint Technology",
    headline: "Systems Built With Architectural Discipline.",
    summary:
      "Production software, cross-platform mobile applications, scalable web SaaS platforms, and practical AI integrations engineered for reliability.",
    capabilities: [
      "Mobile application development",
      "Web and SaaS platforms",
      "AI engineering and automation",
      "Game development",
      "Software engineering",
      "Digital product development",
    ],
    ctaLabel: "Explore Technology Studio",
    ctaHref: "/services/technology",
    accent: "tech",
  },
  {
    id: "creative",
    index: "02",
    name: "Veyomint Creative Studio",
    headline: "Visual Storytelling Engineered to Hold Attention.",
    summary:
      "Custom 2D and 3D character animation, rigged pipelines, atmospheric lighting, and retention-ready films crafted for brands and digital channels.",
    capabilities: [
      "2D and 3D animation",
      "Motion graphics",
      "Product visualization",
      "Commercial advertisements",
      "Brand storytelling",
      "Creative content production",
    ],
    ctaLabel: "Explore Creative Studio",
    ctaHref: "/services/creative",
    accent: "creative",
  },
  {
    id: "academy",
    index: "03",
    name: "Veyomint Academy",
    headline: "Real Studio Workflows Taught Inside Structured Cohorts.",
    summary:
      "Practical, mentor-guided learning combining structured curriculum modules, private batch communities, live sessions, and verifiable project outcomes.",
    capabilities: [
      "Industry-focused education",
      "Professional development",
      "Technical courses",
      "Creative courses",
      "Practical project-based learning",
      "Student mentorship",
    ],
    ctaLabel: "Explore Veyomint Academy",
    ctaHref: "/academy",
    accent: "creative",
  },
];

export function WhereTechMeetsCreativity() {
  const [activeId, setActiveId] = useState<DivisionId>("technology");
  const active = DIVISIONS.find((d) => d.id === activeId) ?? DIVISIONS[0]!;

  return (
    <section className="relative border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div
          data-gsap-reveal=""
          className="grid items-end gap-6 border-b border-[var(--border-subtle)] pb-10 lg:grid-cols-12"
        >
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-[var(--accent-tech-ink)] uppercase">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              Unified Ecosystem
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
              Where Technology Meets Creativity
            </h2>
          </div>
          <p className="text-base leading-relaxed text-[var(--text-secondary)] lg:col-span-5">
            Instead of stitching together isolated agencies, software vendors, and training portals,
            Veyomint aligns engineering, visual production, and cohort education inside one studio architecture.
          </p>
        </div>

        {/* Interactive Asymmetric Split Stage */}
        <div className="mt-12 grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Division Selector Rail */}
          <div className="space-y-3 lg:col-span-5" role="tablist" aria-label="Veyomint divisions">
            {DIVISIONS.map((div) => {
              const selected = div.id === active.id;
              const isCreative = div.accent === "creative";
              return (
                <button
                  key={div.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveId(div.id)}
                  className={`group w-full rounded-2xl border p-5 text-left transition duration-200 ${
                    selected
                      ? isCreative
                        ? "border-[var(--border-creative)] bg-[var(--accent-creative-bg)] shadow-md"
                        : "border-[var(--border-tech)] bg-[var(--accent-tech-bg)] shadow-md"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-medium)] hover:bg-[var(--bg-surface-hover)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`font-[var(--font-jetbrains-mono)] text-xs font-bold ${
                        isCreative ? "text-[var(--accent-creative-ink)]" : "text-[var(--accent-tech-ink)]"
                      }`}
                    >
                      {div.index} / DIVISION
                    </span>
                    <ArrowRight
                      className={`h-4 w-4 transition-transform ${
                        selected
                          ? "translate-x-0.5 text-[var(--text-primary)]"
                          : "text-[var(--text-muted)] group-hover:translate-x-0.5"
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-2 text-xl font-bold text-[var(--text-primary)]">{div.name}</h3>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{div.summary}</p>
                </button>
              );
            })}
          </div>

          {/* Right Live Interactive Preview Stage */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden rounded-3xl border border-[var(--border-medium)] bg-[var(--bg-surface)]"
              >
                {/* Interactive Architectural Visual Header */}
                <div className="relative border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6 sm:p-8">
                  {active.id === "technology" && (
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="rounded-2xl border border-[var(--border-tech)] bg-[var(--bg-surface)] p-4">
                        <Smartphone className="h-5 w-5 text-[var(--accent-tech-ink)]" aria-hidden="true" />
                        <p className="mt-3 text-sm font-bold">Mobile &amp; Games</p>
                        <p className="mt-1 text-xs text-[var(--text-muted)]">
                          Flutter, Native Kotlin, Android Play Store apps
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                        <Code2 className="h-5 w-5 text-[var(--accent-tech-ink)]" aria-hidden="true" />
                        <p className="mt-3 text-sm font-bold">Web &amp; SaaS Core</p>
                        <p className="mt-1 text-xs text-[var(--text-muted)]">
                          Next.js App Router, Strict TS, PostgreSQL
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[var(--border-creative)] bg-[var(--bg-surface)] p-4">
                        <Cpu className="h-5 w-5 text-[var(--accent-creative-ink)]" aria-hidden="true" />
                        <p className="mt-3 text-sm font-bold">AI &amp; Automation</p>
                        <p className="mt-1 text-xs text-[var(--text-muted)]">
                          Structured Gemini pipelines &amp; outbox workers
                        </p>
                      </div>
                    </div>
                  )}

                  {active.id === "creative" && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="relative aspect-video overflow-hidden rounded-xl border border-[var(--border-creative)] bg-black">
                        <OptimizedImage
                          src="/creative/toon-acharya-hero.jpg"
                          alt="ToonAcharya 2D cartoon tutorial and live animation studio key visual"
                          imageType="portfolio"
                          fill
                          sizes="(max-width: 768px) 100vw, 320px"
                          className="object-cover"
                          priority
                        />
                        <span className="absolute bottom-2 left-2 rounded bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-white">
                          ToonAcharya • Studio Reel
                        </span>
                      </div>
                      <div className="relative aspect-video overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-black">
                        <OptimizedImage
                          src="/creative/projects/garib-pav-bhaji.png"
                          alt="Atmospheric Street Animation Frame"
                          imageType="portfolio"
                          fill
                          sizes="(max-width: 768px) 100vw, 320px"
                          className="object-cover"
                        />
                        <span className="absolute bottom-2 left-2 rounded bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-white">
                          Character Rigging &amp; Lighting
                        </span>
                      </div>
                    </div>
                  )}

                  {active.id === "academy" && (
                    <div className="grid gap-3 sm:grid-cols-4">
                      {[
                        { step: "01", label: "Catalog", desc: "Explore curated cohorts" },
                        { step: "02", label: "Verify & Pay", desc: "Razorpay verified checkout" },
                        { step: "03", label: "Batch Unlock", desc: "WhatsApp & Telegram invites" },
                        { step: "04", label: "Ship Work", desc: "Live classes & certificate" },
                      ].map((node) => (
                        <div
                          key={node.step}
                          className="rounded-2xl border border-[var(--border-creative)] bg-[var(--bg-surface)] p-4"
                        >
                          <span className="font-[var(--font-jetbrains-mono)] text-xs font-bold text-[var(--accent-creative-ink)]">
                            {node.step}
                          </span>
                          <p className="mt-2 text-sm font-bold">{node.label}</p>
                          <p className="mt-1 text-xs text-[var(--text-muted)]">{node.desc}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Details + Capabilities Matrix */}
                <div className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-2xl font-bold text-[var(--text-primary)]">{active.headline}</h3>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 text-xs font-semibold text-[var(--text-secondary)]">
                      {active.id === "technology" ? (
                        <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent-tech-ink)]" aria-hidden="true" />
                      ) : active.id === "creative" ? (
                        <Clapperboard className="h-3.5 w-3.5 text-[var(--accent-creative-ink)]" aria-hidden="true" />
                      ) : (
                        <GraduationCap className="h-3.5 w-3.5 text-[var(--accent-creative-ink)]" aria-hidden="true" />
                      )}
                      {active.name}
                    </span>
                  </div>

                  <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                    {active.capabilities.map((cap) => (
                      <div
                        key={cap}
                        className="flex items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)]"
                      >
                        <Sparkles
                          className={`h-3.5 w-3.5 shrink-0 ${
                            active.accent === "creative"
                              ? "text-[var(--accent-creative-ink)]"
                              : "text-[var(--accent-tech-ink)]"
                          }`}
                          aria-hidden="true"
                        />
                        <span>{cap}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-5">
                    <Link
                      href={active.ctaHref}
                      className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-creative)] px-5 py-2.5 text-xs font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
                    >
                      {active.ctaLabel}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/contact"
                      className="text-xs font-semibold text-[var(--accent-tech-ink)] hover:underline"
                    >
                      Scope a custom engagement →
                    </Link>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
