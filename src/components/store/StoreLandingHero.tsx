"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { ArrowRight } from "lucide-react";
import { RollingText } from "@/components/motion/RollingText";
import { OptimizedImage } from "@/components/shared/OptimizedImage";
import {
  STORE_LANDING_HERO_SLIDES,
  STORE_LANDING_VERIFY_LICENSE_HREF,
} from "@/modules/store/store-landing.visuals";

const SLIDE_MS = 6500;

export function StoreLandingHero() {
  const [index, setIndex] = useState(0);
  const regionId = useId();
  const slide = STORE_LANDING_HERO_SLIDES[index] ?? STORE_LANDING_HERO_SLIDES[0];

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || STORE_LANDING_HERO_SLIDES.length < 2) {
      return;
    }
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % STORE_LANDING_HERO_SLIDES.length);
    }, SLIDE_MS);
    return () => window.clearInterval(timer);
  }, []);

  if (!slide) return null;

  const nextIndex = STORE_LANDING_HERO_SLIDES.length > 1 ? (index + 1) % STORE_LANDING_HERO_SLIDES.length : -1;

  return (
    <header className="pb-0">
      <div className="tech-viewport-bleed overflow-hidden border-b border-[var(--border-subtle)]">
        <div className="store-landing-hero-frame relative min-h-[22rem] overflow-hidden sm:min-h-[26rem] lg:min-h-[32rem]">
          {STORE_LANDING_HERO_SLIDES.map((s, i) => {
            const active = i === index;
            const shouldMount = active || i === nextIndex;
            if (!shouldMount) return null;
            return (
              <div
                key={s.id}
                className={`marketing-hero-carousel__slide absolute inset-0 ${active ? "is-active" : ""}`}
                aria-hidden={!active}
              >
                <OptimizedImage
                  src={s.imageSrc}
                  alt=""
                  imageType="carousel"
                  fill
                  priority={i === 0 && active}
                  fetchPriority={i === 0 && active ? "high" : "low"}
                  loading={active ? "eager" : "lazy"}
                  sizes="100vw"
                  className="store-landing-hero-photo object-cover"
                />
              </div>
            );
          })}
          <div aria-hidden="true" className="store-landing-hero-vignette absolute inset-0" />
          <div aria-hidden="true" className="store-landing-hero-glow absolute inset-0" />

          <div className="relative z-10 mx-auto flex min-h-[22rem] max-w-7xl flex-col justify-center px-4 py-10 sm:min-h-[26rem] sm:px-6 sm:py-12 lg:min-h-[32rem] lg:px-8">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-surface)_65%,transparent)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] backdrop-blur-sm">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent-creative)]" />
                Veyomint Store
              </p>

              <h1
                id={regionId}
                className="mt-6 text-[2rem] leading-[1.08] font-bold tracking-[-0.04em] text-[var(--text-primary)] sm:text-5xl lg:text-[3.25rem]"
              >
                {slide.titleLead}{" "}
                <em className="text-[var(--accent-creative-ink)] italic">{slide.titleAccent}</em>
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                {slide.description}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  key={`${slide.id}-primary`}
                  href={slide.href}
                  className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[var(--accent-creative)] px-5 text-sm font-semibold text-[var(--text-inverse)] sm:text-base"
                >
                  <RollingText>{slide.ctaLabel}</RollingText>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                <Link
                  href={STORE_LANDING_VERIFY_LICENSE_HREF}
                  className="inline-flex h-12 items-center justify-center rounded-xl border border-[var(--border-medium)] bg-[color-mix(in_srgb,var(--bg-canvas)_55%,transparent)] px-5 text-sm font-semibold text-[var(--text-primary)] backdrop-blur-sm transition-colors hover:border-[var(--text-primary)] sm:text-base"
                >
                  Verify a license key
                </Link>
              </div>

              <div
                className="mt-10 flex flex-wrap items-center gap-2"
                role="tablist"
                aria-label="Featured store collections"
              >
                {STORE_LANDING_HERO_SLIDES.map((s, i) => {
                  const active = i === index;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`${s.titleLead} ${s.titleAccent}`}
                      onClick={() => setIndex(i)}
                      className={`h-1 cursor-pointer rounded-full transition-[width,background-color] ${
                        active
                          ? "w-10 bg-[var(--accent-creative)]"
                          : "w-6 bg-[var(--border-medium)] hover:bg-[var(--text-muted)]"
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}