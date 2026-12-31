"use client";

import { OptimizedImage } from "@/components/shared/OptimizedImage";
import { useEffect, useState } from "react";
import { CREATIVE_STUDIO_VISUALS } from "@/modules/creative/creative-studio.visuals";

export function CreativeProcessVisual() {
  const [playGif, setPlayGif] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const showGif = playGif && !reducedMotion;

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
      {showGif ? (
        // eslint-disable-next-line @next/next/no-img-element -- animated GIF; poster is next/image still
        <img
          src={CREATIVE_STUDIO_VISUALS.processGif}
          alt=""
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <OptimizedImage
          src={CREATIVE_STUDIO_VISUALS.processPoster}
          alt=""
          imageType="portfolio"
          fill
          sizes="(max-width: 768px) 100vw, 480px"
          className="object-cover"
        />
      )}
      {!reducedMotion ? (
        <button
          type="button"
          onClick={() => setPlayGif((p) => !p)}
          className="absolute bottom-3 right-3 min-h-9 rounded-lg border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-canvas)_85%,transparent)] px-3 text-xs font-medium text-[var(--text-primary)] backdrop-blur-sm"
        >
          {showGif ? "Pause scene" : "Play scene"}
        </button>
      ) : null}
    </div>
  );
}