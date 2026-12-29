"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const SLIDE_MS = 6500;

type MarketingHeroCarouselProps = {
  slides: readonly string[];
  imageClassName: string;
};

export function MarketingHeroCarousel({ slides, imageClassName }: MarketingHeroCarouselProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || slides.length < 2) return;

    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, SLIDE_MS);

    return () => window.clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="marketing-hero-carousel absolute inset-0" aria-hidden="true">
      {slides.map((src, i) => {
        const active = i === index;
        return (
          <div
            key={src}
            className={`marketing-hero-carousel__slide absolute inset-0 ${active ? "is-active" : ""}`}
          >
            <Image
              src={src}
              alt=""
              fill
              priority={i === 0}
              quality={92}
              unoptimized
              sizes="100vw"
              className={`${imageClassName} object-cover`}
            />
          </div>
        );
      })}
    </div>
  );
}