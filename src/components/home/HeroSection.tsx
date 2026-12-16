"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { ArrowRight, Clapperboard, Code2, GraduationCap, Layers, Sparkles } from "lucide-react";
import { MagneticLink } from "@/components/motion/MotionPrimitives";
import type { HeroDivisionFocus } from "@/components/home/Hero3DCanvas";

const LazyHero3DCanvas = dynamic(() => import("@/components/home/Hero3DCanvas"), {
  ssr: false,
  loading: () => <HeroStaticBackdrop />,
});

function HeroStaticBackdrop() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, var(--accent-tech-bg) 0%, transparent 52%), radial-gradient(circle at 48% 58%, var(--accent-creative-bg) 0%, transparent 48%)",
        }}
      />
      <div className="relative flex h-52 w-52 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-gradient-to-b from-[var(--bg-surface)] to-[var(--bg-elevated)] shadow-[0_24px_64px_rgba(15,23,42,0.35)] sm:h-64 sm:w-64">
        <div className="absolute inset-[18%] rounded-full border border-[var(--border-tech)]/60 opacity-80" />
        <div className="absolute inset-[8%] rounded-full border border-[var(--border-creative)]/40 opacity-60" />
        <Image
          src="/logo.png"
          alt="Veyomint brand emblem"
          width={112}
          height={112}
          priority
          className="relative z-10 h-[4.5rem] w-[4.5rem] rounded-full object-contain drop-shadow-lg sm:h-28 sm:w-28"
        />
      </div>
    </div>
  );
}

const DIVISION_STAGE_META: Record<
  HeroDivisionFocus,
  { badge: string; title: string; subtitle: string }
> = {
  all: {
    badge: "Unified Studio Core",
    title: "Technology • Creative Studio • Academy",
    subtitle: "Interact with the orbital nodes or select a division below.",
  },
  technology: {
    badge: "Veyomint Technology",
    title: "Mobile, Web SaaS, AI & Systems",
    subtitle: "Flutter, Next.js App Router, PostgreSQL & practical AI pipelines.",
  },
  creative: {
    badge: "Veyomint Creative Studio",
    title: "2D/3D Animation & Motion Craft",
    subtitle: "Character rigging, atmospheric storytelling, product visuals & reels.",
  },
  academy: {
    badge: "Veyomint Academy",
    title: "Cohorts, Mentorship & Live Classes",
    subtitle: "Structured creative & engineering programs with batch communities.",
  },
};

export function HeroSection() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [focusDivision, setFocusDivision] = useState<HeroDivisionFocus>("all");
  const [inView, setInView] = useState(true);
  const [webglSupported, setWebglSupported] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    setReducedMotion(motionQuery.matches);
    setIsMobile(mobileQuery.matches);

    const onMotionChange = () => setReducedMotion(motionQuery.matches);
    const onMobileChange = () => setIsMobile(mobileQuery.matches);
    motionQuery.addEventListener("change", onMotionChange);
    mobileQuery.addEventListener("change", onMobileChange);

    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
        canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
      setWebglSupported(Boolean(gl));
    } catch {
      setWebglSupported(false);
    }

    return () => {
      motionQuery.removeEventListener("change", onMotionChange);
      mobileQuery.removeEventListener("change", onMobileChange);
    };
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const stageMeta = DIVISION_STAGE_META[focusDivision];

  return (
    <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
      {/* Subtle architectural grid aura (respects theme tokens) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle at 75% 32%, var(--accent-tech-bg) 0%, transparent 48%), radial-gradient(circle at 20% 80%, var(--accent-creative-bg) 0%, transparent 45%)",
        }}
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-24">
        {/* Left Editorial Hero Copy */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-tech)] bg-[var(--accent-tech-bg)] px-3.5 py-1 text-xs font-bold tracking-wider text-[var(--accent-tech-ink)] uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Multidisciplinary Studio &amp; Academy
          </div>

          <h1 className="mt-6 text-4xl leading-[1.06] font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-[3.5rem]">
            Engineering Technology.{" "}
            <span className="block text-[var(--accent-tech-ink)]">Designing Experiences.</span>
            <span className="block text-[var(--accent-creative-ink)]">Creating the Future.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            Veyomint brings software engineering, artificial intelligence, creative production and
            professional education together to build meaningful digital experiences.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <MagneticLink
              href="/portfolio"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-surface)] px-6 text-sm font-semibold text-[var(--text-primary)] shadow-sm transition hover:border-[var(--border-tech)] hover:bg-[var(--bg-surface-hover)]"
            >
              <Layers className="h-4 w-4 text-[var(--accent-tech-ink)]" aria-hidden="true" />
              Explore Our Work
            </MagneticLink>

            <MagneticLink
              href="/contact"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-[var(--accent-creative)] px-6 text-sm font-semibold text-[var(--text-inverse)] shadow-sm transition hover:opacity-90"
            >
              Start a Project
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </MagneticLink>

            <MagneticLink
              href="/academy"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] px-5 text-sm font-semibold text-[var(--accent-creative-ink)] transition hover:opacity-90"
            >
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              Explore Veyomint Academy
            </MagneticLink>
          </div>

          {/* Grounded Discipline Anchors */}
          <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-[var(--border-subtle)] pt-6 text-xs">
            <div>
              <p className="font-bold text-[var(--text-primary)]">Technology</p>
              <p className="mt-0.5 text-[var(--text-muted)]">Apps, SaaS &amp; AI</p>
            </div>
            <div>
              <p className="font-bold text-[var(--text-primary)]">Creative Studio</p>
              <p className="mt-0.5 text-[var(--text-muted)]">2D/3D &amp; Motion</p>
            </div>
            <div>
              <p className="font-bold text-[var(--text-primary)]">Academy</p>
              <p className="mt-0.5 text-[var(--text-muted)]">Cohort Learning</p>
            </div>
          </div>
        </div>

        {/* Right Interactive Three.js 3D Experience Stage */}
        <div className="lg:col-span-6">
          <div
            ref={stageRef}
            className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 shadow-2xl"
          >
            <div className="h-[340px] w-full sm:h-[420px] lg:h-[460px]">
              {webglSupported && !reducedMotion ? (
                <LazyHero3DCanvas
                  focusDivision={focusDivision}
                  onSelectDivision={setFocusDivision}
                  inView={inView}
                  reducedMotion={reducedMotion}
                  isMobile={isMobile}
                />
              ) : (
                <HeroStaticBackdrop />
              )}
            </div>

            {/* Bottom Interactive Division Switcher Overlay */}
            <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-4 backdrop-blur-md">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold tracking-wider text-[var(--accent-tech-ink)] uppercase">
                    {stageMeta.badge}
                  </span>
                  <p className="text-sm font-bold text-[var(--text-primary)]">{stageMeta.title}</p>
                  <p className="text-xs text-[var(--text-muted)]">{stageMeta.subtitle}</p>
                </div>

                <div
                  className="flex flex-wrap gap-1.5"
                  role="group"
                  aria-label="Inspect 3D division satellite"
                >
                  {(
                    [
                      { id: "all", label: "Core", icon: Sparkles },
                      { id: "technology", label: "Tech", icon: Code2 },
                      { id: "creative", label: "Creative", icon: Clapperboard },
                      { id: "academy", label: "Academy", icon: GraduationCap },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    const active = focusDivision === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setFocusDivision(item.id)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                          active
                            ? "border-[var(--border-tech)] bg-[var(--accent-tech-bg)] text-[var(--accent-tech-ink)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        <Icon className="h-3 w-3" aria-hidden="true" />
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
