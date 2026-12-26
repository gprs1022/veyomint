"use client";

import { Fragment, useEffect, useRef, useState } from "react";

const STEP_MS = 900;
const HOLD_STEPS = 3;

/** Splits a CMS story like "Idea → Product → Story → Growth" into its words. */
function toStages(story: string) {
  return story
    .split(/\s*(?:→|->|›|»)\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * The brand story as one centred row. A fill sweeps through it: each word fills from muted to
 * primary, then the hairline after it fills with the accent. Holds when complete, then loops.
 */
export function BrandStory({ story }: { story: string }) {
  const stages = toStages(story);
  const ref = useRef<HTMLDivElement | null>(null);
  // Progress counts words and links in reading order: word0, link0, word1, link1, ...
  const total = stages.length * 2 - 1;
  const [progress, setProgress] = useState(-1);

  useEffect(() => {
    const el = ref.current;
    if (!el || stages.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(total);
      return;
    }
    let timer: number | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        window.clearInterval(timer);
        if (!entry?.isIntersecting) return;
        setProgress(0);
        timer = window.setInterval(
          () => setProgress((p) => (p + 1 > total + HOLD_STEPS ? 0 : p + 1)),
          STEP_MS,
        );
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [stages.length, total]);

  if (stages.length < 2) {
    return (
      <p className="text-center text-3xl tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
        {story}
      </p>
    );
  }

  return (
    <div ref={ref} className="flex justify-center">
      <p className="sr-only">{story}</p>
      <div
        aria-hidden="true"
        className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3 sm:gap-x-6"
      >
        {stages.map((word, i) => (
          <Fragment key={`${word}-${i}`}>
            <span
              data-on={progress >= i * 2}
              className="brand-story__word text-3xl leading-tight tracking-[-0.03em] sm:text-5xl lg:text-6xl"
            >
              {word}
            </span>
            {i < stages.length - 1 && (
              <span
                data-on={progress >= i * 2 + 1}
                className="brand-story__link relative block h-px w-8 bg-[var(--border-medium)] sm:w-14 lg:w-20"
              >
                <span className="absolute inset-0 bg-[var(--accent-creative)]" />
              </span>
            )}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
