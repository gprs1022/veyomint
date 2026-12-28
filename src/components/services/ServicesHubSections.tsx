import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

const JUMP_LINKS = [
  { href: "#services-pillars", label: "Pillars" },
  { href: "#services-process", label: "Process" },
  { href: "#services-catalog", label: "Catalog" },
  { href: "#services-global", label: "Global" },
] as const;

const PILLARS = [
  {
    title: "Technology & software",
    summary: "Mobile apps, Next.js platforms, custom admin systems, and long-lived codebases.",
    href: "/services/technology",
  },
  {
    title: "AI & automation",
    summary: "Practical LLM integrations, workflow automation, and validated data pipelines.",
    href: "/services/practical-ai-automation",
  },
  {
    title: "Animation & creative studio",
    summary: "2D/3D animation, motion graphics, and YouTube-ready packages.",
    href: "/services/creative",
  },
  {
    title: "Education & academy",
    summary: "Live cohorts, recorded classes, and verifiable certificates.",
    href: "/academy",
  },
  {
    title: "Digital store & hire team",
    summary: "Licensed creator assets plus verified voice, script, and studio talent.",
    href: "/store",
  },
] as const;

const HUB_PROCESS = [
  { step: "01", title: "Discover", body: "Goals, constraints, and success metrics in a short written brief." },
  { step: "02", title: "Plan", body: "Milestones, stack choices, and approval gates before build spend." },
  { step: "03", title: "Build", body: "Sprint delivery with demos, tests on critical paths, and staging reviews." },
  { step: "04", title: "Launch", body: "Go-live, handover, and optional support or retainer continuation." },
] as const;

export function ServicesHubHero() {
  return (
    <header className="pt-6 pb-8 sm:pb-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Services" }]} />
      <p className="mt-12 font-[var(--font-jetbrains-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase sm:mt-16">
        Veyomint Studios — India, US, UK &amp; worldwide
      </p>
      <h1 className="mt-5 max-w-4xl text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl lg:text-6xl">
        One team for software, animation, academy, and creator commerce.
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--text-secondary)]">
        Headquartered in Noida, Delhi NCR — we partner with founders and teams remotely across time zones. Pick a pillar
        below or scroll the full studio catalog.
      </p>
      <nav aria-label="On this page" className="mt-8 flex flex-wrap gap-2">
        {JUMP_LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] px-4 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--border-medium)] hover:text-[var(--text-primary)]"
          >
            {link.label}
          </a>
        ))}
      </nav>
    </header>
  );
}

export function ServicesHubPillars() {
  return (
    <section id="services-pillars" className="scroll-mt-24 border-t border-[var(--border-subtle)] py-12 sm:py-16">
      <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl">
        Five pillars
      </h2>
      <ul className="mt-8 grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PILLARS.map((pillar) => (
          <li key={pillar.href}>
            <Link
              href={pillar.href}
              className="flex h-full min-h-11 flex-col rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 transition-colors hover:border-[var(--border-medium)]"
            >
              <span className="text-lg font-semibold text-[var(--text-primary)]">{pillar.title}</span>
              <span className="mt-2 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">{pillar.summary}</span>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-creative-ink)]">
                Explore
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ServicesHubProcess() {
  return (
    <section id="services-process" className="scroll-mt-24 border-t border-[var(--border-subtle)] py-12 sm:py-16">
      <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl">
        How engagements run
      </h2>
      <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {HUB_PROCESS.map((row) => (
          <li key={row.step}>
            <p className="font-[var(--font-jetbrains-mono)] text-xs text-[var(--accent-creative-ink)]">{row.step}</p>
            <h3 className="mt-2 text-lg font-semibold text-[var(--text-primary)]">{row.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{row.body}</p>
          </li>
        ))}
      </ol>
      <Link
        href="/contact"
        className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--text-primary)] hover:underline"
      >
        Start a project conversation
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  );
}

export function ServicesHubGlobalStrip() {
  return (
    <section
      id="services-global"
      className="scroll-mt-24 border-t border-[var(--border-subtle)] py-10 sm:py-12"
      aria-labelledby="services-global-heading"
    >
      <h2 id="services-global-heading" className="text-lg font-semibold text-[var(--text-primary)] sm:text-xl">
        Global readiness
      </h2>
      <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <dt className="font-[var(--font-jetbrains-mono)] text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Time zones
          </dt>
          <dd className="mt-2 text-[var(--text-secondary)]">IST (primary) · overlap with GMT / US Eastern by appointment</dd>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <dt className="font-[var(--font-jetbrains-mono)] text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Commercial
          </dt>
          <dd className="mt-2 text-[var(--text-secondary)]">INR invoicing default · USD / GBP on written agreement</dd>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <dt className="font-[var(--font-jetbrains-mono)] text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Delivery
          </dt>
          <dd className="mt-2 text-[var(--text-secondary)]">Remote-first engineering &amp; creative — secure repos &amp; staged demos</dd>
        </div>
      </dl>
    </section>
  );
}