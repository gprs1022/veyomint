import Image from "next/image";
import type { PublishedMarketingTrust } from "@/modules/cms/cms.repo";
import { TestimonialsSection } from "@/components/marketing/TestimonialsSection";

export { TestimonialsSection } from "@/components/marketing/TestimonialsSection";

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

export function MarketingTrustBlocks({ data }: { data: PublishedMarketingTrust }) {
  return (
    <>
      <ClientLogoStrip logos={data.clientLogos} />
      <VerifiedMetricsStrip metrics={data.metrics} />
      <TestimonialsSection testimonials={data.testimonials} />
    </>
  );
}