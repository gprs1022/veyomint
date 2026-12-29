import Image from "next/image";
import type { PublishedMarketingTrust } from "@/modules/cms/cms.repo";
import { getNameInitials } from "@/modules/cms/cms.types";
import { TestimonialsCarouselSlot } from "@/components/marketing/TestimonialsCarouselSlot";

function isRemote(src: string) {
  return src.startsWith("http") || src.startsWith("/api/media/");
}

export function TestimonialsSection({
  testimonials,
  title = "What clients say",
  headingId = "marketing-testimonials-heading",
  layout = "carousel",
}: {
  testimonials: PublishedMarketingTrust["testimonials"];
  title?: string;
  headingId?: string;
  layout?: "carousel" | "grid";
}) {
  if (testimonials.length === 0) return null;

  return (
    <section
      aria-labelledby={headingId}
      className="border-t border-[var(--border-subtle)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2
          id={headingId}
          className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl"
        >
          {title}
        </h2>
        {layout === "carousel" ? (
          <TestimonialsCarouselSlot testimonials={testimonials} headingId={headingId} />
        ) : (
          <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((item) => (
              <li key={item.id}>
                <figure className="flex h-full flex-col rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6">
                  <div className="flex items-center gap-3">
                    {item.avatarUrl ? (
                      <Image
                        src={item.avatarUrl}
                        alt=""
                        width={48}
                        height={48}
                        unoptimized={isRemote(item.avatarUrl)}
                        className="h-12 w-12 rounded-full object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold text-[var(--text-primary)]"
                      >
                        {getNameInitials(item.clientName)}
                      </span>
                    )}
                    <figcaption>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{item.clientName}</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {[item.role, item.company].filter(Boolean).join(" · ")}
                      </p>
                    </figcaption>
                  </div>
                  <blockquote className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                    <p>&ldquo;{item.quote}&rdquo;</p>
                  </blockquote>
                </figure>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}