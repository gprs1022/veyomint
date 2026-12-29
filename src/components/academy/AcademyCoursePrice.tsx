import { academyCourseDiscountPercent } from "@/modules/academy/academy-pricing";
import { formatMinorCurrency } from "@/modules/cms/cms.types";

type Props = {
  priceMinor: number;
  currency: string;
  compareAtMinor?: number | null;
  /** Card row (homepage catalog) vs footer block vs checkout aside. */
  layout?: "card" | "footer" | "aside";
  className?: string;
};

const SALE_CLASS: Record<NonNullable<Props["layout"]>, string> = {
  card: "text-lg sm:text-xl font-bold tracking-tight",
  footer: "text-2xl sm:text-3xl font-bold tracking-tight",
  aside: "text-3xl sm:text-4xl font-bold tracking-tight",
};

export function AcademyCoursePrice({
  priceMinor,
  currency,
  compareAtMinor,
  layout = "card",
  className = "",
}: Props) {
  const discountPct = academyCourseDiscountPercent(priceMinor, compareAtMinor);
  const hasListPrice = discountPct > 0 && compareAtMinor != null;
  const align = layout === "card" ? "items-end text-right" : "items-start text-left";
  const rowJustify = layout === "card" ? "justify-end" : "justify-start";

  return (
    <div className={`flex flex-col gap-0.5 ${align} ${className}`.trim()}>
      <div className={`flex flex-wrap items-baseline gap-x-2 gap-y-0.5 ${rowJustify}`}>
        <span
          className={`font-[var(--font-jetbrains-mono)] text-[var(--text-primary)] ${SALE_CLASS[layout]}`}
        >
          {formatMinorCurrency(priceMinor, currency)}
        </span>
        {hasListPrice ? (
          <span className="font-[var(--font-jetbrains-mono)] text-sm text-[var(--text-muted)] line-through sm:text-base">
            {formatMinorCurrency(compareAtMinor, currency)}
          </span>
        ) : null}
      </div>
      {hasListPrice ? (
        <span className="font-[var(--font-jetbrains-mono)] text-[10px] font-semibold tracking-wide text-[var(--accent-creative-ink)] uppercase">
          {discountPct}% off
        </span>
      ) : null}
    </div>
  );
}