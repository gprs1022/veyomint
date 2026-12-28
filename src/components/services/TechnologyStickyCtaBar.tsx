"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const WHATSAPP = "https://wa.me/917471178742";

export function TechnologyStickyCtaBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.querySelector("[data-tech-hero]");
    const enquiry = document.getElementById("tech-enquiry");
    if (!hero || !enquiry) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const heroVisible = entries.some((e) => e.target === hero && e.isIntersecting);
        const enquiryVisible = entries.some((e) => e.target === enquiry && e.isIntersecting);
        setVisible(!heroVisible && !enquiryVisible);
      },
      { threshold: 0.08, rootMargin: "0px 0px -20% 0px" },
    );

    observer.observe(hero);
    observer.observe(enquiry);
    return () => observer.disconnect();
  }, []);

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Quick actions"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-canvas)_94%,transparent)] px-4 py-3 backdrop-blur-md sm:hidden"
    >
      <div className="mx-auto flex max-w-7xl gap-2">
        <Link
          href="#tech-enquiry"
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg bg-[var(--accent-creative)] px-3 text-sm font-semibold text-[var(--text-inverse)]"
        >
          Start project
        </Link>
        <a
          href={WHATSAPP}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg border border-[var(--border-medium)] px-3 text-sm font-semibold text-[var(--text-primary)]"
        >
          WhatsApp
        </a>
      </div>
    </div>
  );
}