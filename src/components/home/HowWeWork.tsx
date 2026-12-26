"use client";

import { useEffect, useRef, useState } from "react";

export type WorkStage = { num: string; title: string; desc: string };

/**
 * Vertical list of stages with a scroll-linked progress rail. The stage nearest the middle
 * of the viewport is lit; the rail fills as the list scrolls past. Reduced motion lights all.
 */
export function HowWeWork({ stages }: { stages: WorkStage[] }) {
  const listRef = useRef<HTMLOListElement | null>(null);
  const [active, setActive] = useState(0);
  const [fill, setFill] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReduced(true);
      setFill(1);
      return;
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = list.getBoundingClientRect();
      const mid = window.innerHeight * 0.55;
      setFill(Math.min(1, Math.max(0, (mid - rect.top) / rect.height)));

      const items = Array.from(list.children) as HTMLElement[];
      let best = 0;
      let bestDist = Infinity;
      items.forEach((item, i) => {
        const r = item.getBoundingClientRect();
        const dist = Math.abs(r.top + r.height / 2 - mid);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      setActive(best);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="relative pl-8 sm:pl-12">
      {/* Rail */}
      <span aria-hidden="true" className="absolute top-0 bottom-0 left-[7px] w-px bg-[var(--border-subtle)]">
        <span
          className="absolute inset-x-0 top-0 h-full origin-top bg-[var(--accent-creative)]"
          style={{ transform: `scaleY(${fill})` }}
        />
      </span>

      <ol ref={listRef}>
        {stages.map((stage, i) => {
          const lit = reduced || i === active;
          const passed = reduced || i <= active;
          return (
            <li
              key={stage.num}
              className="relative border-b border-[var(--border-subtle)] py-8 first:pt-0 last:border-b-0 sm:py-10"
            >
              <span
                aria-hidden="true"
                className={`absolute -left-8 h-[15px] w-[15px] rounded-full border transition-colors duration-500 sm:-left-12 ${
                  i === 0 ? "top-1.5" : "top-[calc(2rem+6px)] sm:top-[calc(2.5rem+6px)]"
                } ${
                  passed
                    ? "border-[var(--accent-creative)] bg-[var(--accent-creative)]"
                    : "border-[var(--border-medium)] bg-[var(--bg-canvas)]"
                }`}
              />
              <div className="grid gap-3 sm:grid-cols-[5rem_1fr] sm:gap-8">
                <span
                  className={`font-[var(--font-jetbrains-mono)] text-sm transition-colors duration-500 ${
                    lit ? "text-[var(--accent-creative-ink)]" : "text-[var(--text-muted)]"
                  }`}
                >
                  {stage.num}
                </span>
                <div>
                  <h3
                    className={`text-2xl tracking-[-0.02em] transition-colors duration-500 sm:text-3xl ${
                      lit ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"
                    }`}
                  >
                    {stage.title}
                  </h3>
                  <p
                    className={`mt-3 max-w-lg text-base leading-relaxed transition-opacity duration-500 ${
                      lit ? "opacity-100" : "opacity-50"
                    } text-[var(--text-secondary)]`}
                  >
                    {stage.desc}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
