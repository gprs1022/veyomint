import type { ReactNode } from "react";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/seo/Breadcrumbs";

/**
 * Top of every inner page: breadcrumbs, mono label, large headline and lead,
 * in the same type scale as the homepage hero. `children` sits under the lead
 * (filters, actions, chips).
 */
export function PageHeader({
  breadcrumbs,
  label,
  title,
  lead,
  children,
  className = "",
}: {
  breadcrumbs?: BreadcrumbItem[];
  label?: string;
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={`pt-6 pb-12 sm:pb-16 ${className}`}>
      {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
      {label && (
        <p className="mt-12 font-[var(--font-jetbrains-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase sm:mt-16">
          {label}
        </p>
      )}
      <h1
        className={`${label ? "mt-5" : "mt-12 sm:mt-16"} max-w-4xl text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl lg:text-6xl`}
      >
        {title}
      </h1>
      {lead && (
        <div className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--text-secondary)]">
          {lead}
        </div>
      )}
      {children && <div className="mt-8">{children}</div>}
    </header>
  );
}
