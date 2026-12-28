import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CardArrow } from "@/components/home/SectionHeading";

/**
 * Numbered hairline row used for lists on inner pages (services, roles, posts).
 * The whole row is the link; the round arrow fills on hover.
 */
export function IndexRow({
  index,
  href,
  title,
  description,
  meta,
  children,
  titleAs: TitleTag = "h3",
}: {
  index: number;
  href: string;
  title: string;
  description?: string | null;
  meta?: ReactNode;
  children?: ReactNode;
  titleAs?: "h2" | "h3";
}) {
  return (
    <li className="group relative border-b border-[var(--border-subtle)] first:border-t">
      <div className="grid gap-x-6 gap-y-3 py-7 sm:grid-cols-[3rem_1fr_auto] sm:py-8">
        <span className="font-[var(--font-jetbrains-mono)] text-xs text-[var(--text-muted)] sm:pt-2">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="min-w-0">
          <TitleTag className="text-xl font-medium tracking-[-0.02em] text-[var(--text-primary)] transition-transform duration-300 group-hover:translate-x-1 sm:text-2xl">
            <Link href={href} className="after:absolute after:inset-0">
              {title}
            </Link>
          </TitleTag>
          {description && (
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
              {description}
            </p>
          )}
          {meta && <div className="mt-4">{meta}</div>}
          {children}
        </div>
        <div className="hidden sm:block sm:pt-1">
          <CardArrow>
            <ArrowUpRight className="h-4 w-4" />
          </CardArrow>
        </div>
      </div>
    </li>
  );
}

/** Small outlined tags (tools, platforms) shown under a row or card. */
export function TagList({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li
          key={item}
          className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs text-[var(--text-secondary)]"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
