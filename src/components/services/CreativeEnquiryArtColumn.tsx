"use client";

import { OptimizedImage } from "@/components/shared/OptimizedImage";
import { useEffect, useState } from "react";
import { CREATIVE_STUDIO_VISUALS } from "@/modules/creative/creative-studio.visuals";
import type { EnquiryArtSpec } from "@/modules/creative/creative-enquiry.visuals";

export function CreativeEnquiryArtColumn({ art }: { art: EnquiryArtSpec }) {
  const [playGif, setPlayGif] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const isGif = art.src === CREATIVE_STUDIO_VISUALS.processGif;
  const showGif = isGif && playGif && !reducedMotion;
  const displaySrc = showGif ? art.src : isGif ? CREATIVE_STUDIO_VISUALS.processPoster : art.src;

  return (
    <div className="relative hidden aspect-[4/5] overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] lg:block">
      {showGif ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={art.src} alt={art.alt} className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <OptimizedImage src={displaySrc} alt={art.alt} imageType="portfolio" fill sizes="320px" className="object-cover" />
      )}
      {isGif && !reducedMotion ? (
        <button
          type="button"
          onClick={() => setPlayGif((p) => !p)}
          className="absolute bottom-3 right-3 min-h-9 rounded-lg border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-canvas)_85%,transparent)] px-3 text-xs font-medium text-[var(--text-primary)] backdrop-blur-sm"
        >
          {showGif ? "Pause" : "Play"}
        </button>
      ) : null}
    </div>
  );
}

export function CreativeEnquiryArtStrip({ art }: { art: EnquiryArtSpec }) {
  const src =
    art.src === CREATIVE_STUDIO_VISUALS.processGif ? CREATIVE_STUDIO_VISUALS.processPoster : art.src;
  return (
    <div className="relative mb-6 aspect-[16/9] overflow-hidden rounded-xl border border-[var(--border-subtle)] lg:hidden">
      <OptimizedImage src={src} alt={art.alt} imageType="portfolio" fill sizes="100vw" className="object-cover" />
    </div>
  );
}