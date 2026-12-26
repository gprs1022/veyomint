import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CardArrow } from "@/components/home/SectionHeading";

export type Division = {
  num: string;
  name: string;
  summary: string;
  href: string;
  imageUrl: string | null;
  imageAlt: string;
  links: { label: string; href: string }[];
};

const LINK_LIMIT = 3;

function isRemote(src: string) {
  return src.startsWith("http") || src.startsWith("/api/media/");
}

/** Three division cards side by side: media on top (or an outlined numeral), copy and links below. */
export function DivisionCards({ divisions }: { divisions: Division[] }) {
  return (
    <div data-gsap-stagger-group="" className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {divisions.map((d) => (
        <article
          key={d.num}
          data-gsap-stagger-item=""
          className="group group/card relative flex flex-col overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] transition-colors hover:border-[var(--border-medium)]"
        >
          <div className="division-card__media relative aspect-[4/3] overflow-hidden border-b border-[var(--border-subtle)]">
            {d.imageUrl ? (
              <Image
                src={d.imageUrl}
                alt={d.imageAlt}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 420px"
                unoptimized={isRemote(d.imageUrl)}
                className="object-cover transition-transform duration-700 ease-out group-hover/card:scale-[1.05]"
              />
            ) : (
              <span
                aria-hidden="true"
                className="division-card__numeral absolute inset-0 flex items-center justify-center text-[9rem] leading-none tracking-[-0.06em] transition-transform duration-700 ease-out group-hover/card:scale-[1.06]"
              >
                {d.num}
              </span>
            )}
          </div>

          <div className="flex flex-1 flex-col p-6 sm:p-7">
            <span className="font-[var(--font-jetbrains-mono)] text-xs text-[var(--text-muted)]">
              {d.num}
            </span>
            <h3 className="mt-3 text-2xl tracking-[-0.02em] text-[var(--text-primary)]">
              <Link href={d.href} className="after:absolute after:inset-0">
                {d.name}
              </Link>
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">{d.summary}</p>

            {d.links.length > 0 && (
              <ul className="relative z-10 mt-5 flex flex-wrap gap-1.5">
                {d.links.slice(0, LINK_LIMIT).map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex rounded-full border border-[var(--border-subtle)] px-2.5 py-1 text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-medium)] hover:text-[var(--text-primary)]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-auto flex items-center justify-between gap-3 pt-8 text-sm font-semibold text-[var(--text-primary)]">
              Explore {d.name}
              <CardArrow>
                <ArrowUpRight className="h-4 w-4" />
              </CardArrow>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
