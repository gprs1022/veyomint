import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, Cpu, ShoppingBag, Smartphone, Sparkles } from "lucide-react";
import { TechnologyRoboticBackdrop } from "@/components/services/TechnologyRoboticBackdrop";
import { TechnologyPageSection } from "@/components/services/TechnologyPageSection";
import { TECHNOLOGY_STUDIO_VISUALS } from "@/modules/technology/technology-studio.visuals";

type BentoCard = {
  title: string;
  summary: string;
  href: string;
  icon: LucideIcon;
  emphasis?: boolean;
};

const SERVICE_CARDS: BentoCard[] = [
  {
    title: "Custom Software & SaaS",
    summary:
      "Dashboards, APIs, and internal tools — schema-first PostgreSQL, typed services, and maintainable release engineering.",
    href: "/services/custom-software",
    icon: Cpu,
    emphasis: true,
  },
  {
    title: "Web & Mobile Apps",
    summary: "Cross-platform apps and web platforms with auth, payments, and integration engineering your product needs.",
    href: "/services/mobile-app-development",
    icon: Smartphone,
  },
  {
    title: "AI Automation & Integrations",
    summary:
      "LLM workflows, prompt engineering, RAG over approved docs, and orchestration — with guardrails and human review.",
    href: "/services/practical-ai-automation",
    icon: Sparkles,
  },
  {
    title: "Websites & E-commerce",
    summary: "Build and improve business websites and online stores.",
    href: "/services/websites-and-web-apps",
    icon: ShoppingBag,
  },
];

export function TechnologyServicesBento() {
  return (
    <TechnologyRoboticBackdrop
      imageSrc={TECHNOLOGY_STUDIO_VISUALS.humanoidStudioEmerald}
      imagePosition="88% 35%"
      intensity="subtle"
      className="tech-viewport-bleed border-y border-[var(--border-subtle)] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <TechnologyPageSection
        id="tech-services"
        label="Engineering services"
        title="What we can build for you"
        subtitle="Full-stack engineering, integration work, and AI-driven automation — scoped like a product team, not a slide deck."
        className="border-t-0 py-0"
      >
        <ul className="mt-10 grid min-w-0 grid-cols-1 gap-px overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--border-subtle)] sm:grid-cols-2">
          {SERVICE_CARDS.map((card) => (
            <li key={card.href} className="flex min-h-[12.5rem] bg-[color-mix(in_srgb,var(--bg-surface)_92%,transparent)] backdrop-blur-sm">
              <BentoTile card={card} />
            </li>
          ))}
        </ul>
      </TechnologyPageSection>
      </div>
    </TechnologyRoboticBackdrop>
  );
}

function BentoTile({ card }: { card: BentoCard }) {
  const Icon = card.icon;
  return (
    <Link
      href={card.href}
      className="group flex min-h-[12.5rem] w-full flex-col p-5 transition-colors hover:bg-[color-mix(in_srgb,var(--bg-canvas)_40%,transparent)] sm:min-h-[13.5rem] sm:p-6 lg:p-7"
    >
      <Icon className="h-6 w-6 stroke-[var(--accent-creative-ink)]" strokeWidth={1.6} aria-hidden="true" />
      <span
        className={`mt-4 font-semibold tracking-[-0.02em] text-[var(--text-primary)] ${
          card.emphasis ? "text-xl sm:text-2xl" : "text-lg"
        }`}
      >
        {card.title}
      </span>
      <span className="mt-2 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">{card.summary}</span>
      <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-creative-ink)]">
        View scope
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </Link>
  );
}