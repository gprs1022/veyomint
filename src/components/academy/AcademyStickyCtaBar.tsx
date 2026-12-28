"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function AcademyStickyCtaBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.querySelector("[data-academy-hero]");
    const faq = document.getElementById("faq");
    if (!hero || !faq) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const heroVisible = entries.some((e) => e.target === hero && e.isIntersecting);
        const faqVisible = entries.some((e) => e.target === faq && e.isIntersecting);
        setVisible(!heroVisible && !faqVisible);
      },
      { threshold: 0.08, rootMargin: "0px 0px -20% 0px" },
    );

    observer.observe(hero);
    observer.observe(faq);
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
          href="#courses"
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg bg-[var(--accent-creative)] px-3 text-sm font-semibold text-[var(--text-inverse)]"
        >
          Explore Courses
        </Link>
        <Link
          href="/academy/dashboard"
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg border border-[var(--border-medium)] px-3 text-sm font-semibold text-[var(--text-primary)]"
        >
          My Courses
        </Link>
      </div>
    </div>
  );
}