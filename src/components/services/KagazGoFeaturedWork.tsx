import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { resolveKagazGoFeaturedCopy } from "@/modules/technology/kagazgo-featured.copy";
import { TechnologyPageSection } from "@/components/services/TechnologyPageSection";

type ProductSlice = {
  slug: string;
  name: string;
  tagline: string;
  shortDescription: string;
  playStoreUrl: string | null;
};

export function KagazGoFeaturedWork({ product }: { product: ProductSlice | null }) {
  const copy = resolveKagazGoFeaturedCopy(product);
  const playUrl = product?.playStoreUrl ?? null;

  return (
    <TechnologyPageSection id="tech-featured" label="Featured work" title={copy.headline}>
      <p className="mt-4 max-w-2xl text-sm text-[var(--text-secondary)]">
        Screenshots and store art stay on{" "}
        <Link href="/products/kagazgo" className="font-semibold text-[var(--accent-creative-ink)] hover:underline">
          the product page
        </Link>
        — here is the delivery story only.
      </p>

      <article className="mt-8 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:p-10">
        <p className="inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 text-[10px] font-semibold tracking-wide text-[var(--accent-creative-ink)] uppercase">
          {copy.proof}
        </p>
        <div className="mt-8 grid min-w-0 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <Block label="Challenge" body={copy.challenge} />
          <Block label="What we built" body={copy.built} />
          <Block label="Outcome" body={copy.outcome} className="sm:col-span-2 lg:col-span-1" />
        </div>
        <div className="mt-10 flex flex-wrap gap-3 border-t border-[var(--border-subtle)] pt-8">
          <Link
            href="/products/kagazgo"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--accent-creative)] px-5 text-sm font-semibold text-[var(--text-inverse)]"
          >
            View product &amp; screenshots
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          {playUrl ? (
            <a
              href={playUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border-medium)] px-4 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-canvas)]"
            >
              Google Play
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </article>
    </TechnologyPageSection>
  );
}

function Block({ label, body, className = "" }: { label: string; body: string; className?: string }) {
  return (
    <div className={className}>
      <p className="font-[var(--font-jetbrains-mono)] text-[10px] tracking-wider text-[var(--accent-creative-ink)] uppercase">
        {label}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">{body}</p>
    </div>
  );
}