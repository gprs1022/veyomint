"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Star } from "lucide-react";
import type { PublishedMarketingTrust } from "@/modules/cms/cms.repo";
import { getNameInitials } from "@/modules/cms/cms.types";

type TestimonialItem = PublishedMarketingTrust["testimonials"][number];

const SLIDE_MS = 7000;

function isRemote(src: string) {
  return src.startsWith("http") || src.startsWith("/api/media/");
}

function testimonialRating(item: TestimonialItem): number {
  return item.rating ?? 5;
}

function TestimonialStarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => {
        const filled = index < rating;
        return (
          <Star
            key={index}
            className={`h-4 w-4 ${filled ? "fill-amber-400 text-amber-400" : "text-[var(--border-medium)]"}`}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}

function TestimonialSlide({ item }: { item: TestimonialItem }) {
  const attribution = [item.role, item.company].filter(Boolean).join(" · ");
  const rating = testimonialRating(item);

  return (
    <figure className="testimonial-carousel-card flex min-h-[16rem] flex-col gap-8 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-surface)_90%,transparent)] p-6 backdrop-blur-md sm:min-h-0 sm:flex-row sm:items-center sm:gap-10 sm:p-8 lg:p-10">
      <div className="flex shrink-0 flex-col items-center text-center sm:w-44 sm:items-start sm:text-left">
        {item.avatarUrl ? (
          <Image
            src={item.avatarUrl}
            alt=""
            width={80}
            height={80}
            unoptimized={isRemote(item.avatarUrl)}
            className="h-20 w-20 rounded-full border-2 border-[color-mix(in_srgb,var(--accent-creative)_45%,var(--border-subtle))] object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-20 w-20 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-lg font-bold text-[var(--text-primary)]"
          >
            {getNameInitials(item.clientName)}
          </span>
        )}
        <figcaption className="mt-4">
          <p className="text-base font-semibold text-[var(--text-primary)]">{item.clientName}</p>
          {attribution ? <p className="mt-1 text-sm text-[var(--text-muted)]">{attribution}</p> : null}
        </figcaption>
        <div className="mt-4">
          <TestimonialStarRating rating={rating} />
        </div>
      </div>
      <blockquote className="min-w-0 flex-1 border-[var(--border-subtle)] sm:border-l sm:pl-10">
        <p className="text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
          &ldquo;{item.quote}&rdquo;
        </p>
        {item.projectSlug ? (
          <p className="mt-5">
            <Link
              href={`/portfolio/${item.projectSlug}`}
              className="text-sm font-semibold text-[var(--accent-creative-ink)] hover:underline"
            >
              View related work →
            </Link>
          </p>
        ) : null}
      </blockquote>
    </figure>
  );
}

export function TestimonialCarousel({
  testimonials,
  labelledBy,
}: {
  testimonials: readonly TestimonialItem[];
  labelledBy: string;
}) {
  const [index, setIndex] = useState(0);
  const count = testimonials.length;

  const goTo = useCallback(
    (next: number) => {
      if (count < 1) return;
      setIndex(((next % count) + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, SLIDE_MS);

    return () => window.clearInterval(timer);
  }, [count]);

  if (count === 0) return null;

  return (
    <div className="testimonial-carousel relative" aria-roledescription="carousel" aria-labelledby={labelledBy}>
      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {testimonials.map((item, i) => (
            <div key={item.id} className="w-full shrink-0 px-0.5" aria-hidden={i !== index}>
              <TestimonialSlide item={item} />
            </div>
          ))}
        </div>
      </div>

      {count > 1 ? (
        <div className="mt-6 flex items-center justify-center gap-2">
          {testimonials.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Show testimonial ${i + 1} of ${count}`}
              aria-current={i === index ? "true" : undefined}
              onClick={() => goTo(i)}
              className={`h-2.5 rounded-full transition-all ${
                i === index
                  ? "w-8 bg-[var(--accent-creative)]"
                  : "w-2.5 bg-[var(--border-medium)] hover:bg-[var(--text-muted)]"
              }`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}