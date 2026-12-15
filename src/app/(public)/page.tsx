import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Clapperboard,
  Code2,
  ExternalLink,
  GraduationCap,
  Layers,
  Smartphone,
  Sparkles,
} from "lucide-react";
import {
  getBrandAndContactSettings,
  getFeaturedCoursesPreview,
  getPublishedFaqs,
  getPublishedProducts,
  getPublishedProjects,
  getPublishedServices,
} from "@/modules/cms/cms.repo";
import { formatMinorCurrency } from "@/modules/cms/cms.types";
import {
  CapabilitiesTabs,
  EcosystemExplorer,
  FaqAccordion,
  HomePortfolioExplorer,
  ToolkitTabs,
} from "@/components/home/HomeInteractiveSections";

const INTEGRATED_PIPELINE = [
  "1. Strategy",
  "2. UI/UX",
  "3. Engineering",
  "4. Launch",
  "5. Product Video",
  "6. Social Content",
  "7. Growth",
];

const AI_PILLARS = [
  {
    subtitle: "Enhance Existing Software",
    title: "AI Feature Integration",
    desc: "Embed structured LLM workflows, classification, and smart search directly into Next.js and mobile interfaces.",
    tags: ["Gemini API", "Structured Output"],
  },
  {
    subtitle: "Workflows With Guardrails",
    title: "Practical AI Agents",
    desc: "Deterministic tool-calling pipelines with schema validation, fallbacks, and cost controls.",
    tags: ["Zod Guardrails", "Automation"],
  },
  {
    subtitle: "Zero Manual Repetition",
    title: "Operational Bridges",
    desc: "Connect customer inquiries, webhooks, PostgreSQL triggers, and background outbox workers reliably.",
    tags: ["Webhooks", "PostgreSQL"],
  },
];

const BUSINESS_GOALS = [
  {
    goal: "Launch a Startup",
    headline: "From Concept to MVP",
    desc: "Architecture, Flutter or Next.js build, and PostgreSQL foundation ready for real users.",
    href: "/contact?inquiryType=mobile",
  },
  {
    goal: "Digitize Operations",
    headline: "Custom Internal Portals",
    desc: "Role-based admin dashboards and automated systems replacing fragile spreadsheets.",
    href: "/contact?inquiryType=web",
  },
  {
    goal: "Explain a Product",
    headline: "2D/3D Video & Motion",
    desc: "Animated explainers and launch reels crafted to turn complex software into clear stories.",
    href: "/contact?inquiryType=animation",
  },
];

const PROCESS_STAGES = [
  { num: "01", title: "Discover", desc: "Clarify business objectives, user needs, and technical constraints." },
  { num: "02", title: "Strategize", desc: "Lock database schemas, sprint milestones, and creative direction." },
  { num: "03", title: "Design", desc: "Craft accessible Light/Dark UI tokens and animation storyboards." },
  { num: "04", title: "Build", desc: "Ship strict TypeScript/PostgreSQL code alongside 2D/3D renders." },
  { num: "05", title: "Verify", desc: "Run automated tests, responsive checks, and visual pacing reviews." },
  { num: "06", title: "Grow", desc: "Launch to stores/production and iterate with content and Academy." },
];

export default async function HomePage() {
  const [settings, services, products, projects, courses, faqs] = await Promise.all([
    getBrandAndContactSettings(),
    getPublishedServices(),
    getPublishedProducts(),
    getPublishedProjects(),
    getFeaturedCoursesPreview(),
    getPublishedFaqs("all"),
  ]);

  return (
    <main>
      {/* 1. Hero + Signature Split Studio Composition (Reference: gprstech.netlify.app) */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)] py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-tech)] bg-[var(--accent-tech-bg)] px-3.5 py-1 text-xs font-bold tracking-wider text-[var(--accent-tech-ink)] uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Technology • Creative • AI • Academy
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              We Build Digital Products &amp;{" "}
              <span className="text-[var(--accent-creative-ink)]">
                Create Content That Moves Brands.
              </span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base text-[var(--text-secondary)] sm:text-lg">
              From mobile apps and Next.js + PostgreSQL platforms to 2D/3D animation and Veyomint Academy,{" "}
              {settings.brand.name} unites engineering and storytelling under one roof.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/contact"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-6 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
              >
                Start a Project <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/portfolio"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-5 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-hover)]"
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                Explore Our Work
              </Link>
              <Link
                href="/academy"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] px-5 text-sm font-semibold text-[var(--accent-creative-ink)] transition hover:opacity-90"
              >
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                Open Academy
              </Link>
            </div>
          </div>

          {/* Split Studio Composition Card */}
          <div className="mt-12 rounded-3xl border border-[var(--border-tech)] bg-[var(--bg-surface)] p-5 shadow-xl sm:p-8">
            <div className="grid items-center gap-6 lg:grid-cols-[1fr_auto_1fr]">
              {/* Left: Technology Studio Code + Mobile Card */}
              <div className="space-y-3">
                <div className="rounded-xl border border-[var(--border-tech)] bg-[var(--bg-code)] p-4 font-[var(--font-jetbrains-mono)] text-xs text-sky-300">
                  <div className="mb-3 flex items-center gap-1.5 border-b border-white/10 pb-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-2 text-[11px] text-slate-400">veyomint.core.ts</span>
                  </div>
                  <p>
                    <span className="text-rose-400">export const</span>{" "}
                    <span className="text-sky-300">studio</span> = {"{"}
                  </p>
                  <p className="pl-3 text-slate-300">web: &quot;Next.js + PostgreSQL&quot;,</p>
                  <p className="pl-3 text-slate-300">mobile: &quot;Flutter + Kotlin&quot;,</p>
                  <p className="pl-3 text-emerald-300">integrity: &quot;Zod + Prisma&quot;</p>
                  <p>{"};"}</p>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-600 text-white">
                      <Smartphone className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-bold">Cross-Platform &amp; Web</p>
                      <p className="text-[11px] text-[var(--accent-tech-ink)]">
                        Android • iOS • Web • Postgres
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[var(--accent-tech-bg)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--accent-tech-ink)]">
                    LIVE
                  </span>
                </div>
              </div>

              {/* Center: Veyomint Mark */}
              <div className="flex flex-col items-center justify-center gap-2.5 py-2">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[var(--accent-tech)] bg-[var(--bg-elevated)] shadow-lg">
                  <Image
                    src="/logo.png"
                    alt="Veyomint Studio mark"
                    width={42}
                    height={42}
                    className="h-10 w-10 rounded-full object-contain"
                    priority
                  />
                </div>
                <span className="text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
                  Technology × Creativity
                </span>
              </div>

              {/* Right: Creator Studio 3D Timeline Card */}
              <div className="space-y-3">
                <div className="rounded-xl border border-[var(--border-creative)] bg-[var(--bg-code)] p-4 text-xs text-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-400">3D ANIMATION TIMELINE</span>
                    <span className="text-[11px] text-slate-400">60 FPS Render</span>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-sky-400 to-emerald-400" />
                  </div>
                  <div className="mt-2.5 flex justify-between font-[var(--font-jetbrains-mono)] text-[11px] text-slate-400">
                    <span>00:00:00</span>
                    <span className="text-emerald-300">Blender + After Effects</span>
                    <span>00:04:00</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {["2D/3D Rigging", "Motion Graphics", "Product Reels", "Academy Cohorts"].map(
                    (tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] px-3 py-1 text-xs font-medium text-[var(--accent-creative-ink)]"
                      >
                        {tag}
                      </span>
                    ),
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-[var(--border-subtle)] pt-4 text-xs font-medium text-[var(--text-muted)]">
              <span>Mobile Apps</span>
              <span>•</span>
              <span>Next.js Platforms</span>
              <span>•</span>
              <span>AI &amp; Automation</span>
              <span>•</span>
              <span>2D / 3D Animation</span>
              <span>•</span>
              <span>Veyomint Academy</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Choose Your Path + Integrated Pipeline */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="rounded-full bg-[var(--accent-tech-bg)] px-3 py-1 text-xs font-semibold text-[var(--accent-tech-ink)] uppercase">
            Two Studios. One Partner.
          </span>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Choose Your Path</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Engage our Technology Studio, our Creator Studio, or combine both into one unified launch pipeline.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-tech)] bg-[var(--bg-surface)] p-7">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[var(--accent-tech-bg)] px-3 py-1 text-xs font-semibold text-[var(--accent-tech-ink)]">
                  Engineering &amp; Product
                </span>
                <Code2 className="h-5 w-5 text-[var(--accent-tech-ink)]" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-2xl font-bold">Build Products People Use.</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Flutter mobile apps, Next.js + PostgreSQL platforms, custom admin portals, and practical AI integrations.
              </p>
              <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                {services
                  .filter((s) => s.studio === "TECHNOLOGY")
                  .slice(0, 6)
                  .map((s) => (
                    <li key={s.id} className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent-tech-ink)]" aria-hidden="true" />
                      <span>{s.title}</span>
                    </li>
                  ))}
              </ul>
            </div>
            <Link
              href="/services/technology"
              className="mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[var(--border-tech)] bg-[var(--accent-tech-bg)] px-4 text-sm font-semibold text-[var(--accent-tech-ink)] transition hover:opacity-90"
            >
              Explore Technology Studio <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-creative)] bg-[var(--bg-surface)] p-7">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[var(--accent-creative-bg)] px-3 py-1 text-xs font-semibold text-[var(--accent-creative-ink)]">
                  Motion &amp; Narrative
                </span>
                <Clapperboard className="h-5 w-5 text-[var(--accent-creative-ink)]" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-2xl font-bold">Create Stories People Remember.</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                2D/3D character animation, Blender pipelines, product explainers, and retention-focused editing.
              </p>
              <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                {services
                  .filter((s) => s.studio === "CREATIVE")
                  .slice(0, 6)
                  .map((s) => (
                    <li key={s.id} className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent-creative-ink)]" aria-hidden="true" />
                      <span>{s.title}</span>
                    </li>
                  ))}
              </ul>
            </div>
            <Link
              href="/services/creative"
              className="mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
            >
              Explore Creative Studio <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Integrated Pipeline Card */}
        <div className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-7 text-center">
          <span className="rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-xs font-semibold text-[var(--text-muted)] uppercase">
            Best of Both
          </span>
          <h3 className="mt-3 text-xl font-bold sm:text-2xl">
            Build the Product. Then Tell Its Story.
          </h3>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs font-medium">
            {INTEGRATED_PIPELINE.map((step, idx) => (
              <span key={step} className="inline-flex items-center gap-2">
                <span className="rounded-lg border border-[var(--border-medium)] bg-[var(--bg-elevated)] px-3 py-1.5">
                  {step}
                </span>
                {idx < INTEGRATED_PIPELINE.length - 1 && (
                  <span className="text-[var(--text-muted)]">→</span>
                )}
              </span>
            ))}
          </div>
          <Link
            href="/contact?inquiryType=integrated"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-tech-ink)] hover:underline"
          >
            Scope an integrated build + video launch →
          </Link>
        </div>
      </section>

      {/* 3. Connected Digital Ecosystem */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="rounded-full bg-[var(--accent-tech-bg)] px-3 py-1 text-xs font-semibold text-[var(--accent-tech-ink)] uppercase">
              Connected Capabilities
            </span>
            <h2 className="mt-3 text-3xl font-bold">One Partner Across Your Ecosystem</h2>
          </div>
          <div className="mt-10">
            <EcosystemExplorer />
          </div>
        </div>
      </section>

      {/* 4. Filterable Selected Work + Live Products */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-xs font-semibold text-[var(--text-muted)] uppercase">
            Selected Work
          </span>
          <h2 className="mt-3 text-3xl font-bold">Work That Shows What We Build</h2>
        </div>
        <div className="mt-8">
          <HomePortfolioExplorer projects={projects} />
        </div>

        {products.length > 0 && (
          <div className="mt-14 border-t border-[var(--border-subtle)] pt-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h3 className="text-2xl font-bold">Live Mobile Products</h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Apps and games developed and maintained by Veyomint.
                </p>
              </div>
              <Link href="/products" className="text-sm font-semibold text-[var(--accent-creative-ink)]">
                View all products →
              </Link>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {products.slice(0, 4).map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition hover:border-[var(--border-medium)] hover:bg-[var(--bg-surface-hover)]"
                >
                  <div className="flex items-center gap-3">
                    <Image
                      src={product.iconUrl}
                      alt={product.name}
                      width={44}
                      height={44}
                      className="h-11 w-11 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <span className="text-[10px] font-semibold uppercase text-[var(--accent-creative-ink)]">
                        {product.productStatus}
                      </span>
                      <h4 className="truncate text-sm font-bold">{product.name}</h4>
                    </div>
                  </div>
                  <p className="mt-3 line-clamp-2 text-xs text-[var(--text-secondary)]">
                    {product.shortDescription}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 5. Creative Studio Showcase */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="rounded-full bg-[var(--accent-creative-bg)] px-3 py-1 text-xs font-semibold text-[var(--accent-creative-ink)] uppercase">
              Creator Studio
            </span>
            <h2 className="mt-3 text-3xl font-bold">Stories Designed to Move</h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                img: "/images/image1.png",
                tag: "3D Character Animation",
                title: "ToonAcharya Storytelling",
                desc: "Episodic 3D character animation with custom rigging, lighting, and sound engineering.",
                href: "/services/3d-animation",
              },
              {
                img: "/images/image2.png",
                tag: "Character Design & Rigging",
                title: "Original Character IP",
                desc: "Turnaround sheets, facial topology, and expressive posing built for real production.",
                href: "/services/2d-animation",
              },
              {
                img: "/images/image3.png",
                tag: "Explainer & Motion Design",
                title: "High-Retention Product Reels",
                desc: "Kinetic typography and animated UI explainers built to convert prospects.",
                href: "/services/motion-graphics",
              },
            ].map((card) => (
              <Link
                key={card.title}
                href={card.href}
                className="group overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition hover:border-[var(--border-creative)]"
              >
                <div className="relative aspect-video bg-[var(--bg-canvas)]">
                  <Image
                    src={card.img}
                    alt={card.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 380px"
                    className="object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5">
                  <span className="text-[11px] font-semibold uppercase text-[var(--accent-creative-ink)]">
                    {card.tag}
                  </span>
                  <h3 className="mt-1.5 text-lg font-bold">{card.title}</h3>
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)]">{card.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Interactive Capabilities Tabs + AI Architecture */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold">Capabilities by Studio</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Switch between engineering and animation deliverables loaded from PostgreSQL.
          </p>
        </div>
        <div className="mt-8">
          <CapabilitiesTabs services={services} />
        </div>

        <div className="mt-16 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-7 sm:p-10">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-tech-bg)] px-3 py-1 text-xs font-semibold text-[var(--accent-tech-ink)] uppercase">
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              Practical AI &amp; Automation
            </span>
            <h3 className="mt-3 text-2xl font-bold">Put AI to Work Inside Your Product</h3>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {AI_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5"
              >
                <span className="text-[11px] font-semibold text-[var(--accent-tech-ink)]">
                  {pillar.subtitle}
                </span>
                <h4 className="mt-1.5 text-base font-bold">{pillar.title}</h4>
                <p className="mt-2 text-xs text-[var(--text-secondary)]">{pillar.desc}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {pillar.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Business Goals + Tech Toolkit + Process */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold">What Are You Trying to Build?</h2>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {BUSINESS_GOALS.map((item) => (
              <Link
                key={item.goal}
                href={item.href}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition hover:border-[var(--border-medium)]"
              >
                <span className="text-xs font-semibold uppercase text-[var(--accent-tech-ink)]">
                  {item.goal}
                </span>
                <h3 className="mt-2 text-lg font-bold">{item.headline}</h3>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{item.desc}</p>
                <span className="mt-4 inline-block text-xs font-semibold text-[var(--accent-creative-ink)]">
                  Scope this goal →
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-16">
            <h2 className="text-center text-2xl font-bold">Our Technology Toolkit</h2>
            <div className="mt-6">
              <ToolkitTabs />
            </div>
          </div>

          <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PROCESS_STAGES.map((stage) => (
              <div
                key={stage.num}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
              >
                <span className="font-[var(--font-jetbrains-mono)] text-xs font-bold text-[var(--accent-tech-ink)]">
                  {stage.num}
                </span>
                <h3 className="mt-1 text-base font-bold">{stage.title}</h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{stage.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Founder Story + Veyomint Academy Spotlight */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-7 md:grid-cols-[200px_1fr] md:p-10">
          <div className="flex flex-col items-center gap-3">
            <Image
              src="/images/profile.png"
              alt="Pradeep Singh — Founder of Veyomint"
              width={160}
              height={160}
              className="h-36 w-36 rounded-2xl border border-[var(--border-medium)] object-cover"
            />
            <span className="rounded-full bg-[var(--accent-tech-bg)] px-3 py-0.5 text-xs font-semibold text-[var(--accent-tech-ink)]">
              Founder-Led Craft
            </span>
          </div>
          <div>
            <h2 className="text-2xl font-bold">
              {settings.brand.founder?.name ?? "Pradeep Singh"}
            </h2>
            <p className="text-sm font-medium text-[var(--accent-tech-ink)]">
              {settings.brand.founder?.title ?? "Founder, Software Engineer & Creative Director"}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
              &ldquo;Veyomint was built around a simple principle: businesses and creators should not have to coordinate disconnected teams just to build software and tell its story visually.&rdquo;
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="rounded-lg border border-[var(--border-medium)] px-4 py-2 text-xs font-semibold hover:bg-[var(--bg-surface-hover)]"
              >
                About Veyomint
              </Link>
              {settings.brand.founder?.portfolioUrl && (
                <a
                  href={settings.brand.founder.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Founder Portfolio <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Veyomint Academy Spotlight */}
        <div className="mt-14 rounded-3xl border border-[var(--border-creative)] bg-[var(--bg-surface)] p-7 sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase text-[var(--accent-creative-ink)]">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                Veyomint Academy
              </span>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                Learn Animation With Community &amp; Live Classes
              </h2>
            </div>
            <Link
              href="/academy"
              className="rounded-lg bg-[var(--accent-creative)] px-4 py-2.5 text-xs font-semibold text-[var(--text-inverse)]"
            >
              Open Academy Portal →
            </Link>
          </div>

          {courses.length > 0 && (
            <div className="mt-7 grid gap-5 md:grid-cols-2">
              {courses.slice(0, 2).map((course) => (
                <Link
                  key={course.id}
                  href={`/academy/courses/${course.slug}`}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 transition hover:border-[var(--border-creative)]"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--accent-creative-ink)]">
                      {course.level}
                    </span>
                    <span className="font-[var(--font-jetbrains-mono)] font-bold">
                      {formatMinorCurrency(course.priceMinor, course.currency)}
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold">{course.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                    {course.subtitle}
                  </p>
                  <p className="mt-3 text-[11px] text-[var(--text-muted)]">
                    {course.durationLabel} • {course.scheduleSummary}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 9. FAQ Accordion & Final CTA */}
      <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {faqs.length > 0 && (
            <div className="mb-14">
              <h2 className="text-center text-2xl font-bold sm:text-3xl">
                Questions Before We Start
              </h2>
              <div className="mt-8">
                <FaqAccordion faqs={faqs} />
              </div>
            </div>
          )}

          <div className="rounded-3xl border border-[var(--border-tech)] bg-[var(--bg-surface)] p-8 text-center sm:p-12">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Have an Idea Worth Building or a Story Worth Telling?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-[var(--text-secondary)]">
              Launch an MVP, modernize internal systems, produce 2D/3D animation, or join Veyomint Academy.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3.5">
              <Link
                href="/contact"
                className="rounded-lg bg-[var(--accent-creative)] px-6 py-3 text-sm font-semibold text-[var(--text-inverse)]"
              >
                Start Your Project
              </Link>
              <Link
                href="/academy"
                className="rounded-lg border border-[var(--border-medium)] bg-[var(--bg-elevated)] px-6 py-3 text-sm font-semibold"
              >
                Browse Academy Courses
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
