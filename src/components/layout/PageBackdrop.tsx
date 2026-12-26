"use client";

import { useEffect, useRef } from "react";

const SPACING = 26;
const DOT = 1.2;
const POINTER_RADIUS = 160;

/**
 * Animated dot field behind the top of every page: a slow diagonal wave lifts dots in and out,
 * the crest picks up the accent colour, and dots near the pointer brighten.
 * Colours come from theme tokens; static under reduced motion; paused off-screen.
 */
export function PageBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    const pointer = { x: -9999, y: -9999 };
    let ink = "#888";
    let accent = "#00d992";
    let base = 0.2;
    let boost = 0.55;

    const readColors = () => {
      const styles = getComputedStyle(document.documentElement);
      ink = styles.getPropertyValue("--text-muted").trim() || ink;
      accent = styles.getPropertyValue("--accent-creative").trim() || accent;
      base = parseFloat(styles.getPropertyValue("--backdrop-dot-base")) || base;
      boost = parseFloat(styles.getPropertyValue("--backdrop-dot-boost")) || boost;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      const time = t / 1000;
      for (let y = SPACING / 2; y < height; y += SPACING) {
        for (let x = SPACING / 2; x < width; x += SPACING) {
          // Two slow waves crossing the field give an organic, non-repeating swell.
          const wave =
            Math.sin(x * 0.006 + y * 0.004 - time * 0.6) * 0.5 +
            Math.sin(x * 0.003 - y * 0.007 + time * 0.35) * 0.5;
          const lift = Math.max(0, wave); // 0..1
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const near = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / POINTER_RADIUS);

          const strength = Math.min(1, lift * 0.9 + near);
          ctx.globalAlpha = Math.min(1, base + strength * boost);
          ctx.fillStyle = lift > 0.82 || near > 0.55 ? accent : ink;
          ctx.beginPath();
          ctx.arc(x, y, DOT + strength * 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (t: number) => {
      if (visible) draw(t);
      frame = requestAnimationFrame(loop);
    };

    readColors();
    resize();

    const onResize = () => {
      resize();
      if (reduced) draw(0);
    };
    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    // Re-read tokens when the theme toggle flips the <html> class/attribute.
    const themeObserver = new MutationObserver(() => {
      readColors();
      if (reduced) draw(0);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "style"],
    });

    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
    });
    io.observe(canvas);

    window.addEventListener("resize", onResize);
    if (reduced) {
      draw(0);
    } else {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      frame = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      themeObserver.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="page-backdrop pointer-events-none absolute inset-x-0 top-0 -z-10 h-[760px] w-full"
    />
  );
}
