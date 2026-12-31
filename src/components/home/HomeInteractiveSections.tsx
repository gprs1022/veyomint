"use client";

import React, { useState } from "react";
import { OptimizedImage } from "@/components/shared/OptimizedImage";
import Link from "next/link";
import { ArrowRight, Code2, Clapperboard } from "lucide-react";

export interface HomeServiceItem {
  id: string;
  slug: string;
  studio: "TECHNOLOGY" | "CREATIVE";
  title: string;
  shortDesc: string;
}

export interface HomeProjectItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  studio: "TECHNOLOGY" | "CREATIVE";
  attribution: string;
  headline: string;
  technologies: string[];
  coverImageUrl: string;
}

export interface HomeFaqItem {
  id: string;
  question: string;
  answer: string;
}

const ECOSYSTEM_NODES = [
  {
    id: "mobile",
    label: "Mobile Applications",
    category: "TECHNOLOGY",
    role: "Native & Cross-Platform",
    details: ["Flutter Engine", "Native Android (Kotlin)", "Offline SQLite", "Push Notifications"],
  },
  {
    id: "web",
    label: "Web Platforms",
    category: "TECHNOLOGY",
    role: "Next.js App Router",
    details: ["React & TypeScript", "SSR / ISR & SEO", "WCAG AA Tokens", "Admin Portals"],
  },
  {
    id: "backend",
    label: "Backend & PostgreSQL",
    category: "TECHNOLOGY",
    role: "Transactional APIs",
    details: ["PostgreSQL & Prisma", "Zod Validation", "Idempotent Webhooks", "Outbox Workers"],
  },
  {
    id: "ai-agents",
    label: "AI & Automation",
    category: "AI",
    role: "Practical Workflows",
    details: ["Gemini & LLM APIs", "Structured Outputs", "Webhook Pipelines", "Semantic Search"],
  },
  {
    id: "animation-3d",
    label: "3D Animation & CGI",
    category: "CREATIVE",
    role: "Blender Production",
    details: ["3D Modeling", "Armature Rigging", "Scene Lighting", "Storytelling Worlds"],
  },
  {
    id: "motion-video",
    label: "Motion & Video",
    category: "CREATIVE",
    role: "High-Retention Edits",
    details: ["After Effects", "Premiere Pro", "Product Explainers", "Reels & Shorts"],
  },
] as const;

const TOOLKIT_TABS = [
  {
    id: "mobile",
    label: "Mobile",
    items: ["Flutter", "Dart", "Kotlin", "Android SDK", "SQLite"],
  },
  {
    id: "web",
    label: "Web",
    items: ["Next.js", "React 19", "TypeScript", "Tailwind CSS", "Playwright"],
  },
  {
    id: "backend",
    label: "Backend & DB",
    items: ["PostgreSQL", "Prisma ORM", "Node.js", "Zod", "Razorpay Webhooks"],
  },
  {
    id: "creative",
    label: "Creative Tools",
    items: ["Blender 3D", "After Effects", "Premiere Pro", "Adobe Animate", "Figma"],
  },
] as const;

export function EcosystemExplorer() {
  const [selectedId, setSelectedId] = useState<string>(ECOSYSTEM_NODES[0].id);
  const activeNode =
    ECOSYSTEM_NODES.find((node) => node.id === selectedId) ?? ECOSYSTEM_NODES[0];

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ECOSYSTEM_NODES.map((node) => {
          const isSelected = node.id === activeNode.id;
          const isCreative = node.category === "CREATIVE";
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => setSelectedId(node.id)}
              aria-pressed={isSelected}
              className={`rounded-2xl border p-5 text-left transition ${
                isSelected
                  ? isCreative
                    ? "border-[var(--border-creative)] bg-[var(--accent-creative-bg)]"
                    : "border-[var(--border-tech)] bg-[var(--accent-tech-bg)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-medium)] hover:bg-[var(--bg-surface-hover)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[var(--text-muted)]">{node.role}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-semibold ${
                    isCreative
                      ? "bg-[var(--accent-creative-bg)] text-[var(--accent-creative-ink)]"
                      : "bg-[var(--accent-tech-bg)] text-[var(--accent-tech-ink)]"
                  }`}
                >
                  {node.category}
                </span>
              </div>
              <h3 className="mt-2.5 text-base font-bold text-[var(--text-primary)]">
                {node.label}
              </h3>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {node.details.map((item) => (
                  <span
                    key={item}
                    className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-xs text-[var(--text-secondary)]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4 text-sm">
        <div>
          <span className="font-semibold text-[var(--accent-tech-ink)]">
            Selected Node: {activeNode.label}
          </span>
          <span className="ml-2 text-[var(--text-secondary)]">
            — {activeNode.details.join(" • ")}
          </span>
        </div>
        <Link
          href="/contact"
          className="text-xs font-semibold text-[var(--accent-creative-ink)] hover:underline"
        >
          Discuss this capability →
        </Link>
      </div>
    </div>
  );
}

export function HomePortfolioExplorer({ projects }: { projects: HomeProjectItem[] }) {
  const [filter, setFilter] = useState<"all" | "apps" | "websites" | "animation">("all");

  const filtered =
    filter === "all" ? projects : projects.filter((p) => p.category === filter);
  const featured = filtered[0];
  const secondary = filtered.slice(1, 4);

  return (
    <div>
      <div className="flex flex-wrap justify-center gap-2">
        {[
          { id: "all", label: "All Projects" },
          { id: "apps", label: "Mobile Apps" },
          { id: "websites", label: "Web Platforms" },
          { id: "animation", label: "Animation & Motion" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id as typeof filter)}
            aria-pressed={filter === tab.id}
            className={`rounded-lg border px-4 py-2 text-xs font-semibold transition ${
              filter === tab.id
                ? "border-[var(--border-tech)] bg-[var(--accent-tech-bg)] text-[var(--accent-tech-ink)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
          <p className="text-sm text-[var(--text-secondary)]">
            No published projects match this filter yet.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {featured && (
            <div className="grid overflow-hidden rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-surface)] lg:grid-cols-12">
              <div className="relative aspect-video bg-[var(--bg-elevated)] lg:col-span-7 lg:aspect-auto lg:min-h-[300px]">
                <OptimizedImage
                  src={featured.coverImageUrl}
                  alt={featured.title}
                  imageType="portfolio"
                  fill
                  sizes="(max-width: 1024px) 100vw, 680px"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col justify-between p-6 lg:col-span-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-[var(--accent-tech-bg)] px-2.5 py-0.5 font-semibold uppercase text-[var(--accent-tech-ink)]">
                      {featured.category}
                    </span>
                    <span className="text-[var(--text-muted)]">{featured.attribution}</span>
                  </div>
                  <h3 className="mt-3 text-xl font-bold">{featured.title}</h3>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">{featured.headline}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {featured.technologies.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-xs text-[var(--text-muted)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
                <Link
                  href={`/portfolio/${featured.slug}`}
                  className="mt-6 inline-flex w-fit items-center gap-1.5 rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)]"
                >
                  View Case Study <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}

          {secondary.length > 0 && (
            <div className="grid gap-5 md:grid-cols-3">
              {secondary.map((project) => (
                <Link
                  key={project.id}
                  href={`/portfolio/${project.slug}`}
                  className="group flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition hover:border-[var(--border-medium)] hover:bg-[var(--bg-surface-hover)]"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold uppercase text-[var(--accent-tech-ink)]">
                      {project.category}
                    </span>
                    <span className="text-[var(--text-muted)]">{project.attribution}</span>
                  </div>
                  <h4 className="mt-2.5 text-base font-bold group-hover:text-[var(--accent-tech-ink)]">
                    {project.title}
                  </h4>
                  <p className="mt-1.5 line-clamp-2 text-xs text-[var(--text-secondary)]">
                    {project.headline}
                  </p>
                  <span className="mt-auto pt-4 text-xs font-semibold text-[var(--accent-tech-ink)]">
                    Read Details →
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function CapabilitiesTabs({ services }: { services: HomeServiceItem[] }) {
  const [tab, setTab] = useState<"TECHNOLOGY" | "CREATIVE">("TECHNOLOGY");
  const visible = services.filter((s) => s.studio === tab);

  return (
    <div>
      <div className="flex justify-center">
        <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
          <button
            type="button"
            onClick={() => setTab("TECHNOLOGY")}
            aria-pressed={tab === "TECHNOLOGY"}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              tab === "TECHNOLOGY"
                ? "bg-[var(--accent-tech-bg)] text-[var(--accent-tech-ink)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            Technology Capabilities
          </button>
          <button
            type="button"
            onClick={() => setTab("CREATIVE")}
            aria-pressed={tab === "CREATIVE"}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              tab === "CREATIVE"
                ? "bg-[var(--accent-creative-bg)] text-[var(--accent-creative-ink)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Clapperboard className="h-3.5 w-3.5" aria-hidden="true" />
            Creative Capabilities
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((service, idx) => (
          <Link
            key={service.id}
            href={`/services/${service.slug}`}
            className="flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition hover:border-[var(--border-medium)] hover:bg-[var(--bg-surface-hover)]"
          >
            <span
              className={`font-[var(--font-jetbrains-mono)] text-xs font-semibold ${
                tab === "CREATIVE"
                  ? "text-[var(--accent-creative-ink)]"
                  : "text-[var(--accent-tech-ink)]"
              }`}
            >
              0{idx + 1}
            </span>
            <h3 className="mt-2 text-lg font-bold">{service.title}</h3>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{service.shortDesc}</p>
            <span className="mt-auto pt-4 text-xs font-semibold text-[var(--accent-tech-ink)]">
              View deliverables →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function ToolkitTabs() {
  const [activeTab, setActiveTab] = useState<string>(TOOLKIT_TABS[0].id);
  const current = TOOLKIT_TABS.find((t) => t.id === activeTab) ?? TOOLKIT_TABS[0];

  return (
    <div>
      <div className="flex flex-wrap justify-center gap-2">
        {TOOLKIT_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            aria-pressed={activeTab === tab.id}
            className={`rounded-lg border px-4 py-2 text-xs font-semibold transition ${
              activeTab === tab.id
                ? "border-[var(--border-tech)] bg-[var(--accent-tech-bg)] text-[var(--accent-tech-ink)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {current.items.map((item) => (
          <div
            key={item}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)]"
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}

export function FaqAccordion({ faqs }: { faqs: HomeFaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  if (faqs.length === 0) return null;

  return (
    <ul className="border-t border-[var(--border-subtle)]">
      {faqs.map((faq, i) => {
        const isOpen = openId === faq.id;
        const panelId = `faq-panel-${faq.id}`;
        return (
          <li key={faq.id} className="border-b border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : faq.id)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className="group flex w-full items-start gap-5 py-6 text-left sm:gap-8 sm:py-7"
            >
              <span className="pt-1.5 font-[var(--font-jetbrains-mono)] text-xs text-[var(--text-muted)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span
                className={`flex-1 text-lg leading-snug tracking-[-0.01em] transition-colors sm:text-xl ${
                  isOpen
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]"
                }`}
              >
                {faq.question}
              </span>
              <span
                aria-hidden="true"
                className={`relative mt-0.5 h-8 w-8 shrink-0 rounded-full border transition-colors duration-300 ${
                  isOpen
                    ? "border-[var(--accent-creative)] bg-[var(--accent-creative)] text-[var(--text-inverse)]"
                    : "border-[var(--border-medium)] text-[var(--text-secondary)] group-hover:border-[var(--text-secondary)]"
                }`}
              >
                <span
                  className={`absolute inset-0 m-auto h-px w-3 bg-current transition-transform duration-300 ${
                    isOpen ? "rotate-45" : ""
                  }`}
                />
                <span
                  className={`absolute inset-0 m-auto h-3 w-px bg-current transition-transform duration-300 ${
                    isOpen ? "rotate-45" : ""
                  }`}
                />
              </span>
            </button>
            <div
              id={panelId}
              className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <p className="max-w-2xl pr-12 pb-7 pl-10 text-base leading-relaxed text-[var(--text-secondary)] sm:pl-[3.25rem]">
                  {faq.answer}
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
