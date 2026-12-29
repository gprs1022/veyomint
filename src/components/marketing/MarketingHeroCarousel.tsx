"use client";

import { useEffect, useState } from "react";
import { OptimizedImage } from "@/components/shared/OptimizedImage";

const SLIDE_MS = 6500;

type MarketingHeroCarouselProps = {
  slides: readonly string[];
  imageClassName: string;
};

/**
 * Hero carousel optimized for LCP and ImageKit free-plan bandwidth:
 * - Only mounts the active slide (index 0 eagerly with high priority) and
 *   prepares the immediate next slide so offscreen slides are never downloaded at startup.
 * - Uses OptimizedImage with automatic local fallback.
 */
export function MarketingHeroCarousel({ slides, imageClassName }: MarketingHeroCarouselProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || slides.length < 2) return;

    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, SLIDE_MS);

    return () => window.clearInterval(timer);
  }, [slides.length]);

  const nextIndex = slides.length > 1 ? (index + 1) % slides.length : -1;

  return (
    <div className="marketing-hero-carousel absolute inset-0" aria-hidden="true">
      {slides.map((src, i) => {
        const active = i === index;
        const shouldMount = active || i === nextIndex;
        if (!shouldMount) return null;

        return (
          <div
            key={src}
            className={`marketing-hero-carousel__slide absolute inset-0 ${active ? "is-active" : ""}`}
          >
            <OptimizedImage
              src={src}
              alt=""
              imageType="carousel"
              fill
              priority={i === 0 && active}
              fetchPriority={i === 0 && active ? "high" : "low"}
              loading={active ? "eager" : "lazy"}
              sizes="100vw"
              className={`${imageClassName} object-cover`}
            />
          </div>
        );
      })}
    </div>
  );
}
