import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { buildCanonicalUrl } from "@/lib/seo/metadata";
import { JsonLd } from "@/components/seo/JsonLd";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function buildBreadcrumbListJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.label,
      ...(item.href ? { item: buildCanonicalUrl(item.href) } : {}),
    })),
  };
}

export function Breadcrumbs({
  items,
  className = "",
  showNav = true,
}: {
  items: BreadcrumbItem[];
  className?: string;
  /** When false, only JSON-LD is emitted (studio landings). */
  showNav?: boolean;
}) {
  if (items.length === 0) return null;

  return (
    <>
      <JsonLd data={buildBreadcrumbListJsonLd(items)} />
      {showNav ? (
      <nav
        aria-label="Breadcrumb"
        className={`flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)] ${className}`}
      >
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <span key={`${item.label}-${index}`} className="inline-flex items-center gap-1.5">
              {index > 0 && (
                <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              )}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="transition-colors hover:text-[var(--text-primary)]"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={isLast ? "font-medium text-[var(--text-secondary)]" : undefined}
                >
                  {item.label}
                </span>
              )}
            </span>
          );
        })}
      </nav>
      ) : null}
    </>
  );
}
