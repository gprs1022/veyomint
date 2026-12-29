import Image from "next/image";
import { Star } from "lucide-react";
import type { PublishedMarketingTrust } from "@/modules/cms/cms.repo";
import { getNameInitials } from "@/modules/cms/cms.types";

type TestimonialItem = PublishedMarketingTrust["testimonials"][number];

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
            className={`h-3.5 w-3.5 ${filled ? "fill-amber-400 text-amber-400" : "text-[var(--border-medium)]"}`}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}

/** Single featured quote (inquiry sidebar, compact trust blocks). */
export function ClientTestimonialHighlight({
  testimonials,
  heading = "Client testimonial",
}: {
  testimonials: PublishedMarketingTrust["testimonials"];
  heading?: string;
}) {
  const item = testimonials[0];
  if (!item) return null;

  const attribution = [item.role, item.company].filter(Boolean).join(" · ");
  const rating = testimonialRating(item);

  return (
    <figure className="mt-8 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <h3 className="font-[var(--font-jetbrains-mono)] text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
        {heading}
      </h3>
      <div className="mt-2">
        <TestimonialStarRating rating={rating} />
      </div>
      <blockquote className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
        <p>&ldquo;{item.quote}&rdquo;</p>
      </blockquote>
      <div className="mt-4 flex items-center gap-3 border-t border-[var(--border-subtle)] pt-4">
        {item.avatarUrl ? (
          <Image
            src={item.avatarUrl}
            alt=""
            width={40}
            height={40}
            unoptimized={isRemote(item.avatarUrl)}
            className="h-10 w-10 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent-creative)] text-xs font-bold text-[var(--text-inverse)]"
          >
            {getNameInitials(item.clientName)}
          </span>
        )}
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-[var(--text-primary)]">{item.clientName}</span>
          {attribution ? (
            <span className="block truncate text-xs text-[var(--text-muted)]">{attribution}</span>
          ) : null}
        </span>
      </div>
    </figure>
  );
}