import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, Cpu, Globe, Smartphone, Sparkles } from "lucide-react";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { RollingText } from "@/components/motion/RollingText";
import { TECHNOLOGY_STUDIO_VISUALS } from "@/modules/technology/technology-studio.visuals";
import { VEYOMINT_CONTACT_EMAIL } from "@/lib/contact-email";

const SECTION_BORDER = "border-t border-[var(--border-subtle)]";

const DELIVERY_STEPS = [
  {
    index: "01",
    title: "Discovery",
    hint: "1–2 weeks",
    body: "Scope, priorities, dependencies, and success metrics before design or build.",
    deliverable: "Scope, priorities, dependencies, estimate, and timeline.",
  },
  {
    index: "02",
    title: "Design & architecture",
    hint: "2–4 weeks",
    body: "Flows, data model, integrations, and accessible UI direction aligned with your release target.",
    deliverable: "Prototype or workflow map, plus integration and data requirements.",
  },
  {
    index: "03",
    title: "Build & QA",
    hint: "Sprint-based",
    body: "Implementation, automated tests on critical paths, and staging demos each sprint.",
    deliverable: "Milestone demos, staging build, and agreed acceptance checklist.",
  },
  {
    index: "04",
    title: "Launch & handover",
    hint: "Post-go-live",
    body: "Production deploy, documentation, and clear ownership of code, access, and support terms.",
    deliverable: "Deployment, documentation, and agreed source code, access, and support terms.",
  },
] as const;

const ENGAGEMENT_MODELS = [
  {
    title: "Fixed-Scope Build",
    whenToChoose: "For a defined MVP, website, or application.",
    body: "Agreed deliverables, milestones, and handover — ideal when requirements are bounded and the launch date is fixed.",
    featured: false,
  },
  {
    title: "Ongoing Engineering",
    whenToChoose: "For an existing product with a recurring backlog.",
    body: "Monthly capacity, priority cadence, and reporting — PostgreSQL-first architecture with room to evolve after v1.",
    featured: true,
  },
  {
    title: "AI Automation Sprint",
    whenToChoose: "For validating one workflow before wider rollout.",
    body: "Map the current process, ship a prototype, and agree how success will be measured — with human review on exceptions.",
    featured: false,
  },
] as const;

const TECH_FAQS = [
  {
    q: "How do you price technology projects?",
    a: "We quote after discovery — fixed scope for MVPs, milestone plans for larger SaaS builds, or monthly retainers for ongoing work. We share written estimates before any paid build phase.",
  },
  {
    q: "Typical timelines for an MVP?",
    a: "Most focused MVPs land in roughly 8–14 weeks depending on auth, payments, admin needs, and third-party integrations. We confirm dates in the discovery milestone plan.",
  },
  {
    q: "Who owns the source code?",
    a: "For client-funded custom work, you receive the agreed repository and deployment artifacts after milestone payments clear, per your statement of work. Veyomint retains no hidden backdoors.",
  },
  {
    q: "Do you sign NDAs?",
    a: "Yes — mutual NDAs are standard for enterprise and startup engagements. Share your template or ours during discovery.",
  },
  {
    q: "What support do you provide after launch?",
    a: "We include an agreed handover window for critical fixes, plus optional monthly retainers for upgrades, monitoring, and feature work.",
  },
  {
    q: "How does handover and maintenance work?",
    a: "At launch you receive deployment docs, repository access per your statement of work, and credential handover checklists. Ongoing maintenance is scoped as a retainer or ad-hoc blocks — we do not leave production access ambiguous.",
  },
  {
    q: "How do you approach AI and prompt engineering?",
    a: "We map the workflow first, then add LLM steps only where they help — prompt templates, retrieval (RAG) over documents you approve, output guardrails, and logging. Sensitive actions still go through human review; we do not ship unbounded auto-send to customers or production data paths without your sign-off.",
  },
] as const;

const TECH_WHATSAPP = {
  display: "+91 74711 78742",
  href: "https://wa.me/917471178742",
} as const;

const CORE_PILLARS: {
  title: string;
  summary: string;
  href: string;
  icon: LucideIcon;
}[] = [
  {
    title: "Mobile Apps",
    summary: "Flutter and native Android apps built for store release, offline resilience, and clean APIs.",
    href: "/services/mobile-app-development",
    icon: Smartphone,
  },
  {
    title: "Web & SaaS",
    summary: "Next.js, TypeScript, and PostgreSQL platforms tuned for SEO, auth, and conversion.",
    href: "/services/websites-and-web-apps",
    icon: Globe,
  },
  {
    title: "Custom Software",
    summary: "Admin portals, workflows, and integrations shaped around how your team actually operates.",
    href: "/services/custom-software",
    icon: Cpu,
  },
  {
    title: "AI & Automation",
    summary: "Practical LLM tooling, validated pipelines, and automation where it saves real hours.",
    href: "/services/practical-ai-automation",
    icon: Sparkles,
  },
];

export function TechnologyStudioHero({
  availabilityLabel,
  afterHero,
}: {
  availabilityLabel?: string | null;
  afterHero?: ReactNode;
}) {
  return (
    <header data-tech-hero className="pb-0">
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Services", href: "/services" },
            { label: "Technology Studio" },
          ]}
        />
      </div>

      <div className="tech-viewport-bleed mt-8 overflow-hidden border-y border-[var(--border-subtle)] lg:mt-10">
        <div className="tech-studio-hero-frame relative min-h-[28rem] overflow-hidden sm:min-h-[32rem] lg:min-h-[38rem]">
          <Image
            src={TECHNOLOGY_STUDIO_VISUALS.heroEngineerHumanoid}
            alt=""
            fill
            priority
            sizes="100vw"
            className="tech-studio-hero-photo object-cover"
          />
          <div aria-hidden="true" className="absolute inset-0 tech-studio-hero-vignette" />
          <div aria-hidden="true" className="absolute inset-0 tech-studio-hero-glow" />
          <div aria-hidden="true" className="absolute inset-0 tech-studio-hero-grain" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[var(--bg-canvas)] via-transparent to-[var(--bg-canvas)]/25 lg:from-transparent"
          />

          <div className="relative z-10 mx-auto flex min-h-[28rem] max-w-7xl flex-col justify-center px-4 py-14 sm:min-h-[32rem] sm:px-6 lg:min-h-[36rem] lg:px-8 lg:py-16">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-surface)_82%,transparent)] px-4 py-1.5 text-sm text-[var(--text-secondary)] backdrop-blur-sm">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--accent-creative)]" />
                Veyomint Technology Studio
              </p>
              {availabilityLabel ? (
                <p className="mt-4 inline-flex w-fit items-center rounded-full border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-surface)_80%,transparent)] px-3 py-1 text-xs font-medium text-[var(--accent-creative-ink)] backdrop-blur-sm">
                  {availabilityLabel}
                </p>
              ) : null}
              <h1 className="mt-8 text-[2.75rem] leading-[1.04] font-bold tracking-[-0.04em] text-[var(--text-primary)] sm:text-6xl lg:text-[3.6rem]">
                Engineering technology.
                <span className="block">
                  Designing <em className="text-[var(--accent-creative-ink)]">experiences.</em>
                </span>
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-[var(--text-secondary)]">
                Veyomint brings software engineering, artificial intelligence, and integration work together to build
                meaningful digital products — with human review before anything reaches production.
              </p>
              <div className="mt-9 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center">
                <Link
                  href="/contact?studio=technology"
                  className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)] sm:px-6 sm:text-base"
                >
                  <RollingText>Discuss your project</RollingText>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                <Link
                  href="/portfolio/apps"
                  className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[var(--border-medium)] bg-[color-mix(in_srgb,var(--bg-canvas)_55%,transparent)] px-4 text-sm font-semibold text-[var(--text-primary)] backdrop-blur-sm transition-colors hover:border-[var(--text-primary)] sm:px-6 sm:text-base"
                >
                  <RollingText>See our work</RollingText>
                </Link>
              </div>
            </div>
          </div>
        </div>
        {afterHero}
      </div>
    </header>
  );
}

export function TechnologyCorePillars() {
  return (
    <section className="border-t border-[var(--border-subtle)] py-12 sm:py-16" aria-labelledby="tech-core-pillars">
      <h2 id="tech-core-pillars" className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl">
        What we build
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
        Four core tracks — each links to a detailed service page with deliverables and stack notes.
      </p>
      <ul className="mt-8 grid min-w-0 gap-4 sm:grid-cols-2">
        {CORE_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <li key={pillar.href}>
              <Link
                href={pillar.href}
                className="flex min-h-11 flex-col rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 transition-colors hover:border-[var(--border-medium)]"
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                </span>
                <span className="mt-4 text-lg font-semibold text-[var(--text-primary)]">{pillar.title}</span>
                <span className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{pillar.summary}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function TechnologyDeliveryProcess() {
  return (
    <section className={`${SECTION_BORDER} py-14 sm:py-20`} aria-labelledby="tech-delivery-process">
      <h2 id="tech-delivery-process" className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl">
        Delivery approach
      </h2>
      <p className="mt-3 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">
        A predictable four-step path from first call to production — timelines adjust with scope, not surprises.
      </p>
      <ol className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {DELIVERY_STEPS.map((step, i) => (
          <li key={step.index} className="relative min-w-0">
            {i < DELIVERY_STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute top-5 left-[calc(100%+0.5rem)] hidden h-px w-4 bg-[var(--border-medium)] lg:block"
              />
            )}
            <p className="font-[var(--font-jetbrains-mono)] text-xs text-[var(--accent-creative-ink)]">{step.index}</p>
            <h3 className="mt-2 text-lg font-semibold text-[var(--text-primary)]">{step.title}</h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">{step.hint}</p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">{step.body}</p>
            <p className="mt-3 text-xs font-medium text-[var(--text-primary)]">You get: {step.deliverable}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function TechnologyEngagementModels() {
  return (
    <section className={`${SECTION_BORDER} py-14 sm:py-20`} aria-labelledby="tech-engagement-models">
      <h2 id="tech-engagement-models" className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl">
        Engagement models
      </h2>
      <p className="mt-3 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">
        Starting points for budgeting — final terms are confirmed in writing after discovery.
      </p>
      <ul className="mt-8 grid min-w-0 gap-4 lg:grid-cols-3">
        {ENGAGEMENT_MODELS.map((model) => (
          <li key={model.title}>
            <article
              className={`flex h-full min-h-11 flex-col rounded-[var(--radius-lg)] border bg-[var(--bg-canvas)] p-6 ${
                model.featured
                  ? "border border-[var(--border-subtle)] border-t-4 border-t-[var(--accent-creative)]"
                  : "border-[var(--border-subtle)]"
              }`}
            >
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">{model.title}</h3>
              <p className="mt-2 text-xs font-medium text-[var(--accent-creative-ink)]">{model.whenToChoose}</p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">{model.body}</p>
              <Link
                href="/contact?studio=technology"
                className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-creative-ink)] hover:underline"
              >
                Discuss this model
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function TechnologyFaqs() {
  return (
    <section className={`${SECTION_BORDER} py-14 sm:py-20`} aria-labelledby="tech-faqs">
      <p className="font-[var(--font-jetbrains-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">FAQ</p>
      <h2 id="tech-faqs" className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl">
        Scope, ownership, and handover
      </h2>
      <div className="mt-8 divide-y divide-[var(--border-subtle)] rounded-[var(--radius-lg)] border border-[var(--border-subtle)]">
        {TECH_FAQS.map((item) => (
          <details key={item.q} className="group px-4 py-1 sm:px-5">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-3 text-sm font-semibold text-[var(--text-primary)] marker:content-none [&::-webkit-details-marker]:hidden">
              {item.q}
              <span
                aria-hidden="true"
                className="shrink-0 text-[var(--text-muted)] transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="pb-4 text-sm leading-relaxed text-[var(--text-secondary)]">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function TechnologyConversionCta() {
  return (
    <section className={`${SECTION_BORDER} py-12 sm:py-16`} aria-labelledby="tech-cta">
      <div className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-8 sm:px-10 sm:py-10">
        <h2 id="tech-cta" className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
          Start a tech project
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          Share your scope, timeline, and stack preferences. We respond with next steps — no spam lists.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/contact?studio=technology"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-5 text-sm font-semibold text-[var(--text-inverse)]"
          >
            Contact form
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <a
            href={TECH_WHATSAPP.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border-medium)] px-5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-canvas)]"
          >
            WhatsApp {TECH_WHATSAPP.display}
          </a>
          <a
            href={`mailto:${VEYOMINT_CONTACT_EMAIL}`}
            className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border-medium)] px-5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-canvas)]"
          >
            Email us
          </a>
        </div>
        <p className="mt-5 text-xs text-[var(--text-muted)]">
          Inquiry data is handled per our{" "}
          <Link href="/privacy" className="text-[var(--accent-tech-ink)] underline">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </section>
  );
}