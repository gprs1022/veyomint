import Image from "next/image";
import Link from "next/link";
import type { PublishedMarketingTrust } from "@/modules/cms/cms.repo";
import { getNameInitials } from "@/modules/cms/cms.types";

function isRemote(src: string) {
  return src.startsWith("http") || src.startsWith("/api/media/");
}

export function ClientLogoStrip({
  logos,
  stripLabel = "Teams we've shipped with",
}: {
  logos: PublishedMarketingTrust["clientLogos"];
  stripLabel?: string;
}) {
  if (logos.length === 0) return null;

  return (
    <section
      aria-label="Client and partner logos"
      className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-10 sm:py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-center font-[var(--font-jetbrains-mono)] text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
          {stripLabel}
        </p>
        <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
          {logos.map((logo) => (
            <li key={logo.id}>
              {logo.websiteUrl ? (
                <a
                  href={logo.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block"
                  aria-label={`${logo.name} (opens in new tab)`}
                >
                  <LogoImage logoUrl={logo.logoUrl} name={logo.name} />
                </a>
              ) : (
                <span className="block">
                  <LogoImage logoUrl={logo.logoUrl} name={logo.name} />
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function LogoImage({ logoUrl, name }: { logoUrl: string; name: string }) {
  return (
    <span className="relative flex h-9 w-[7.5rem] items-center justify-center">
      <Image
        src={logoUrl}
        alt={name}
        width={120}
        height={36}
        unoptimized={isRemote(logoUrl)}
        className="max-h-9 w-auto object-contain opacity-80 grayscale transition-all duration-300 group-hover:opacity-100 group-hover:grayscale-0"
      />
    </span>
  );
}

export function VerifiedMetricsStrip({ metrics }: { metrics: PublishedMarketingTrust["metrics"] }) {
  if (metrics.length === 0) return null;

  return (
    <section
      aria-label="Verified delivery metrics"
      className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-10 sm:py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <dl className="grid grid-cols-2 divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {metrics.slice(0, 4).map((metric, i) => (
            <div
              key={metric.id}
              className={`px-5 py-6 text-center sm:py-8 ${i > 0 ? "border-t border-[var(--border-subtle)] sm:border-t-0" : ""}`}
            >
              <dd className="font-[var(--font-jetbrains-mono)] text-2xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums sm:text-3xl">
                {metric.value}
              </dd>
              <dt className="mt-2 text-xs leading-snug text-[var(--text-secondary)] sm:text-sm">{metric.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function TestimonialsSection({
  testimonials,
  title = "What clients say",
  headingId = "marketing-testimonials-heading",
}: {
  testimonials: PublishedMarketingTrust["testimonials"];
  title?: string;
  headingId?: string;
}) {
  if (testimonials.length === 0) return null;

  const useWideLayout = testimonials.length <= 2;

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
        <ul
          className={
            useWideLayout
              ? "mt-10 grid gap-6"
              : "mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          }
        >
          {testimonials.map((item) => (
            <li key={item.id}>
              <figure
                className={`flex h-full flex-col rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6 ${
                  useWideLayout ? "sm:flex-row sm:items-start sm:gap-6" : ""
                }`}
              >
                <div className="flex items-center gap-3 sm:block">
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
                  <figcaption className="sm:mt-4">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{item.clientName}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {[item.role, item.company].filter(Boolean).join(" · ")}
                    </p>
                  </figcaption>
                </div>
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-[var(--text-secondary)] sm:mt-0">
                  <p>&ldquo;{item.quote}&rdquo;</p>
                  {item.projectSlug && (
                    <p className="mt-3">
                      <Link
                        href={`/portfolio/${item.projectSlug}`}
                        className="text-xs font-semibold text-[var(--accent-creative-ink)] hover:underline"
                      >
                        View related work →
                      </Link>
                    </p>
                  )}
                </blockquote>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function MarketingTrustBlocks({ data }: { data: PublishedMarketingTrust }) {
  return (
    <>
      <ClientLogoStrip logos={data.clientLogos} />
      <VerifiedMetricsStrip metrics={data.metrics} />
      <TestimonialsSection testimonials={data.testimonials} />
    </>
  );
}