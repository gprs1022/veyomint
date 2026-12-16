import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqPageJsonLd } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  ArrowRight,
  Bot,
  Compass,
  ExternalLink,
  GraduationCap,
  Layers,
  Mail,
  MessageSquare,
} from "lucide-react";
import {
  getBrandAndContactSettings,
  getFeaturedCoursesPreview,
  getPublishedFaqs,
  getPublishedProducts,
  getPublishedProjects,
  getPublishedServices,
  getPublishedTeamMembers,
} from "@/modules/cms/cms.repo";
import { formatMinorCurrency, getNameInitials } from "@/modules/cms/cms.types";
import { toSafeAssetUrl, toSafeExternalUrl } from "@/lib/url";
import { GsapScrollOrchestrator } from "@/components/motion/MotionPrimitives";
import { HeroSection } from "@/components/home/HeroSection";
import { WhereTechMeetsCreativity } from "@/components/home/WhereTechMeetsCreativity";
import {
  CreativeShowreelSpotlight,
  ProductDeviceShowcase,
} from "@/components/home/HomepageShowcases";
import {
  CapabilitiesTabs,
  EcosystemExplorer,
  FaqAccordion,
  HomePortfolioExplorer,
  ToolkitTabs,
} from "@/components/home/HomeInteractiveSections";
import { SocialIconRow } from "@/components/layout/SocialLinks";

const AI_ARCHITECTURES = [
  {
    index: "01",
    subtitle: "Structured Intelligence",
    title: "AI Feature Integration",
    desc: "Production LLM classification, structured extraction, and semantic search embedded seamlessly inside web & mobile workflows.",
    tags: ["Gemini API", "Zod Schemas"],
  },
  {
    index: "02",
    subtitle: "Guarded Workflows",
    title: "Deterministic AI Agents",
    desc: "Tool-calling automations engineered with validation boundaries, deterministic fallbacks, and real audit logs.",
    tags: ["Tool Calling", "PostgreSQL"],
  },
  {
    index: "03",
    subtitle: "Reliable Messaging",
    title: "Operational Bridges",
    desc: "Transactional outbox workers, verified webhook handlers, and background job queues connecting user actions cleanly.",
    tags: ["Webhooks", "Outbox Workers"],
  },
];

const METHODOLOGY_STAGES = [
  {
    num: "01",
    title: "Discover",
    desc: "Map real business goals, product bottlenecks, and visual storytelling constraints before writing code or sketching frames.",
  },
  {
    num: "02",
    title: "Architect",
    desc: "Lock normalized PostgreSQL schemas, strict Zod API boundaries, and scene pacing beat-sheets.",
  },
  {
    num: "03",
    title: "Design",
    desc: "Craft accessible Light/Dark interface tokens alongside custom rigged character turnarounds and storyboards.",
  },
  {
    num: "04",
    title: "Engineer & Produce",
    desc: "Ship strict TypeScript, Flutter, and Next.js applications alongside 24 FPS animated sequences.",
  },
  {
    num: "05",
    title: "Verify",
    desc: "Enforce automated unit, integration, and Playwright browser checks plus visual pacing reviews.",
  },
  {
    num: "06",
    title: "Launch & Teach",
    desc: "Deploy to Google Play and Vercel production while sharing verified workflows inside Veyomint Academy.",
  },
];

const COMPANY_VALUES = [
  {
    title: "Engineering Honesty",
    desc: "Server-verified transactions, real RBAC authorization, and zero invented metrics or synthetic filler.",
  },
  {
    title: "Craft Over Templates",
    desc: "Every software system and animated character rig is engineered deliberately for longevity and clarity.",
  },
  {
    title: "Unified Ownership",
    desc: "Products, narrative media, and cohort learning reinforce each other inside one coherent organization.",
  },
];

export const metadata: Metadata = buildPageMetadata({
  absoluteTitle: true,
  title: "Veyomint — Technology Company, Creative Studio & Academy",
  description:
    "Veyomint builds mobile apps, full-stack web platforms, AI automation, 2D/3D animation films, and industry training through Veyomint Academy across Delhi NCR, Madhya Pradesh, and India.",
  path: "/",
});

export default async function HomePage() {
  const [settings, services, products, projects, teamMembers, courses, faqs] =
    await Promise.all([
      getBrandAndContactSettings(),
      getPublishedServices(),
      getPublishedProducts(),
      getPublishedProjects(),
      getPublishedTeamMembers(),
      getFeaturedCoursesPreview(),
      getPublishedFaqs("all"),
    ]);

  const creativeProductions = projects
    .filter((p) => p.studio === "CREATIVE")
    .sort((a, b) => {
      if (a.slug === "toonacharya-creative-animation-showcase") return -1;
      if (b.slug === "toonacharya-creative-animation-showcase") return 1;
      return 0;
    })
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      headline: p.headline,
      coverImageUrl: p.coverImageUrl,
      attribution: p.attribution,
      year: p.year,
      technologies: p.technologies,
      creativeDiscipline: p.caseStudy.creativeDiscipline,
      durationLabel: p.caseStudy.durationLabel,
      frameRate: p.caseStudy.frameRate,
    }));

  return (
    <main>
      <JsonLd data={buildFaqPageJsonLd(faqs)} />
      <GsapScrollOrchestrator />

      {/* Section 2: Immersive Interactive 3D Hero */}
      <HeroSection />

      {/* Section 3: Brand Introduction & Company Vision */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-20 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div data-gsap-reveal="" className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-[var(--accent-creative-ink)] uppercase">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Company Vision
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {settings.brand.story}
            </h2>
            <p className="mt-4 text-sm font-medium text-[var(--text-muted)]">
              {settings.brand.name} — {settings.brand.positioning}
            </p>
          </div>

          <div data-gsap-reveal="" className="space-y-6 lg:col-span-7">
            <p className="text-xl leading-relaxed font-medium text-[var(--text-primary)] sm:text-2xl">
              Modern products succeed when disciplined software engineering and memorable visual
              storytelling move at the same pace.
            </p>
            <p className="text-base leading-relaxed text-[var(--text-secondary)]">
              Veyomint unites full-stack application development, original 2D and 3D animation, and
              cohort-based practitioner training under one studio standard—so founders can build,
              launch, and communicate their ideas without fragmented vendors.
            </p>
            <div className="flex flex-wrap items-center gap-5 border-t border-[var(--border-subtle)] pt-5 text-xs font-semibold">
              <Link href="/about" className="text-[var(--accent-tech-ink)] hover:underline">
                Read our company story →
              </Link>
              <Link href="/team" className="text-[var(--accent-creative-ink)] hover:underline">
                Meet the builders →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Where Technology Meets Creativity (Replaces static screenshot block) */}
      <WhereTechMeetsCreativity />

      {/* Section 5: Featured Products & Applications (Real Device Mockups) */}
      {products.length > 0 && (
        <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div data-gsap-reveal="" className="mb-12 max-w-3xl">
              <span className="text-xs font-bold tracking-widest text-[var(--accent-tech-ink)] uppercase">
                Shipped Software &amp; Apps
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Featured Products &amp; Applications
              </h2>
              <p className="mt-3 text-base text-[var(--text-secondary)]">
                Live Android tools and mobile experiences built, maintained, and published by
                Veyomint with full store privacy documentation.
              </p>
            </div>
            <ProductDeviceShowcase products={products} />
          </div>
        </section>
      )}

      {/* Section 6: Creative Studio Portfolio & Cinematic Showreel */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            data-gsap-reveal=""
            className="mb-10 flex flex-wrap items-end justify-between gap-4"
          >
            <div className="max-w-2xl">
              <span className="text-xs font-bold tracking-widest text-[var(--accent-creative-ink)] uppercase">
                Veyomint Creative Studio
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Animation Showreel &amp; Narrative Productions
              </h2>
              <p className="mt-3 text-base text-[var(--text-secondary)]">
                2D character animation, custom rigs, and atmospheric storytelling crafted across
                our studio channels and client productions.
              </p>
            </div>
            <Link
              href="/portfolio/animation"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] px-4 py-2 text-xs font-semibold text-[var(--accent-creative-ink)] transition hover:opacity-90"
            >
              Browse Full Creative Portfolio <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {creativeProductions.length > 0 && (
            <CreativeShowreelSpotlight productions={creativeProductions} />
          )}

          {/* Complete Selected Portfolio Filter Explorer */}
          <div className="mt-16 border-t border-[var(--border-subtle)] pt-14">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h3 className="text-2xl font-bold">Cross-Studio Work Explorer</h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Filter published software apps, web platforms, and animation productions.
                </p>
              </div>
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-tech-ink)] hover:underline"
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                View All Portfolio
              </Link>
            </div>
            <HomePortfolioExplorer projects={projects} />
          </div>
        </div>
      </section>

      {/* Section 7: Engineering & Technology Capabilities */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div data-gsap-reveal="" className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold tracking-widest text-[var(--accent-tech-ink)] uppercase">
              Engineering &amp; Creative Depth
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Engineering &amp; Studio Capabilities
            </h2>
            <p className="mt-3 text-sm text-[var(--text-secondary)]">
              Explore service deliverables, connected architecture nodes, and production tools managed in PostgreSQL.
            </p>
          </div>

          <div className="mt-10">
            <CapabilitiesTabs services={services} />
          </div>

          {/* Connected Ecosystem Node Explorer */}
          <div className="mt-16 border-t border-[var(--border-subtle)] pt-14">
            <h3 className="text-center text-2xl font-bold">Connected System Architecture</h3>
            <div className="mt-8">
              <EcosystemExplorer />
            </div>
          </div>

          {/* Practical AI Engineering */}
          <div
            data-gsap-stagger-group=""
            className="mt-16 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-7 sm:p-10"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[var(--accent-tech-ink)] uppercase">
                  <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                  AI &amp; Automation Systems
                </span>
                <h3 className="mt-2 text-2xl font-bold">Practical AI Engineered Into Production</h3>
              </div>
              <Link
                href="/contact?inquiryType=ai"
                className="text-xs font-semibold text-[var(--accent-creative-ink)] hover:underline"
              >
                Scope an AI workflow →
              </Link>
            </div>

            <div className="mt-7 grid gap-6 md:grid-cols-3">
              {AI_ARCHITECTURES.map((pillar) => (
                <div
                  key={pillar.title}
                  data-gsap-stagger-item=""
                  className="border-l-2 border-[var(--border-tech)] pl-4"
                >
                  <span className="font-[var(--font-jetbrains-mono)] text-xs font-bold text-[var(--accent-tech-ink)]">
                    {pillar.index} • {pillar.subtitle}
                  </span>
                  <h4 className="mt-1.5 text-base font-bold">{pillar.title}</h4>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">{pillar.desc}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {pillar.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Technology Toolkit */}
          <div className="mt-16">
            <h3 className="text-center text-2xl font-bold">Our Technology &amp; Studio Toolkit</h3>
            <div className="mt-6">
              <ToolkitTabs />
            </div>
          </div>
        </div>
      </section>

      {/* Section 8: Our Team & Employee Profiles */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            data-gsap-reveal=""
            className="flex flex-wrap items-end justify-between gap-4"
          >
            <div className="max-w-2xl">
              <span className="text-xs font-bold tracking-widest text-[var(--accent-tech-ink)] uppercase">
                People Behind Veyomint
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Our Team &amp; Engineering Builders
              </h2>
              <p className="mt-3 text-base text-[var(--text-secondary)]">
                Verified profiles of the engineers, 2D animators, and leadership building Veyomint
                software and creative productions.
              </p>
            </div>
            <Link
              href="/team"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
            >
              View All Team Profiles <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {teamMembers.length > 0 && (
            <div data-gsap-stagger-group="" className="mt-10 grid gap-6 md:grid-cols-2">
              {teamMembers.slice(0, 4).map((member) => {
                const safeAvatar = toSafeAssetUrl(member.avatarUrl);
                const safeLinks = member.socialLinks
                  .map((l) => ({ ...l, safeUrl: toSafeExternalUrl(l.url) }))
                  .filter(
                    (l): l is { label: string; url: string; safeUrl: string } =>
                      Boolean(l.safeUrl),
                  );

                return (
                  <article
                    key={member.id}
                    data-gsap-stagger-item=""
                    className="flex flex-col justify-between rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition hover:border-[var(--border-medium)]"
                  >
                    <div>
                      <div className="flex items-start gap-4">
                        {safeAvatar ? (
                          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-canvas)]">
                            <Image
                              src={safeAvatar}
                              alt={member.name}
                              fill
                              sizes="64px"
                              unoptimized={
                                safeAvatar.startsWith("http") ||
                                safeAvatar.startsWith("/api/media/")
                              }
                              className="object-cover"
                            />
                          </div>
                        ) : (
                          <div
                            aria-hidden="true"
                            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-tech)] bg-[var(--accent-tech-bg)] text-base font-bold text-[var(--accent-tech-ink)]"
                          >
                            {getNameInitials(member.name)}
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <span className="rounded-full bg-[var(--accent-tech-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-tech-ink)]">
                            {member.department}
                          </span>
                          <h3 className="mt-1.5 text-xl font-bold text-[var(--text-primary)]">
                            <Link
                              href={`/team/${member.slug}`}
                              className="hover:text-[var(--accent-tech-ink)]"
                            >
                              {member.name}
                            </Link>
                          </h3>
                          <p className="text-sm font-medium text-[var(--accent-creative-ink)]">
                            {member.role}
                          </p>
                        </div>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {member.bio}
                      </p>

                      {member.capabilities.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {member.capabilities.slice(0, 4).map((skill) => (
                            <span
                              key={skill}
                              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--text-muted)]"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4 text-xs">
                      <div className="flex flex-wrap gap-3">
                        {safeLinks.slice(0, 2).map((link) => (
                          <a
                            key={link.label}
                            href={link.safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          >
                            {link.label}
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                      <Link
                        href={`/team/${member.slug}`}
                        className="font-semibold text-[var(--accent-tech-ink)] hover:underline"
                      >
                        View Profile →
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Section 9: Veyomint Academy Introduction */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 rounded-3xl border border-[var(--border-creative)] bg-[var(--bg-surface)] p-7 sm:p-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[var(--accent-creative-ink)] uppercase">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                Veyomint Academy
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Learn Production Craft Through Structured Cohorts
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                Every course unlocks a dedicated cohort batch with instant Razorpay-verified
                enrollment, private WhatsApp and Telegram student communities, live scheduled classes,
                assignments, and verifiable completion certificates.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/academy"
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-creative)] px-5 py-2.5 text-xs font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
                >
                  Open Academy Portal <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/academy/dashboard"
                  className="rounded-xl border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-4 py-2.5 text-xs font-semibold hover:bg-[var(--bg-surface-hover)]"
                >
                  Student Portal
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {courses.slice(0, 2).map((course) => (
                <Link
                  key={course.id}
                  href={`/academy/courses/${course.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 transition hover:border-[var(--border-creative)] hover:bg-[var(--bg-surface-hover)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-full bg-[var(--accent-creative-bg)] px-2.5 py-0.5 font-semibold text-[var(--accent-creative-ink)]">
                        {course.level}
                      </span>
                      <span className="font-[var(--font-jetbrains-mono)] font-bold text-[var(--text-primary)]">
                        {formatMinorCurrency(course.priceMinor, course.currency)}
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-bold group-hover:text-[var(--accent-creative-ink)]">
                      {course.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs text-[var(--text-secondary)]">
                      {course.subtitle}
                    </p>
                  </div>
                  <div className="mt-5 border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--text-muted)]">
                    {course.durationLabel} • {course.scheduleSummary}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 10: Company Values & Working Methodology */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div data-gsap-reveal="" className="max-w-2xl">
            <span className="text-xs font-bold tracking-widest text-[var(--accent-tech-ink)] uppercase">
              How We Work
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Company Values &amp; Delivery Methodology
            </h2>
          </div>

          <div data-gsap-stagger-group="" className="mt-10 grid gap-6 md:grid-cols-3">
            {COMPANY_VALUES.map((val) => (
              <div
                key={val.title}
                data-gsap-stagger-item=""
                className="border-t-2 border-[var(--border-creative)] pt-5"
              >
                <h3 className="text-lg font-bold text-[var(--text-primary)]">{val.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {val.desc}
                </p>
              </div>
            ))}
          </div>

          <div
            data-gsap-stagger-group=""
            className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {METHODOLOGY_STAGES.map((stage) => (
              <div
                key={stage.num}
                data-gsap-stagger-item=""
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
              >
                <span className="font-[var(--font-jetbrains-mono)] text-xs font-bold text-[var(--accent-tech-ink)]">
                  {stage.num}
                </span>
                <h3 className="mt-1.5 text-base font-bold">{stage.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {stage.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 11: Contact, FAQs & Project Inquiry */}
      <section className="bg-[var(--bg-canvas)] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {faqs.length > 0 && (
            <div className="mb-16">
              <h2 className="text-center text-2xl font-bold sm:text-3xl">
                Questions Before We Start
              </h2>
              <div className="mt-8">
                <FaqAccordion faqs={faqs} />
              </div>
            </div>
          )}

          <div className="grid items-center gap-8 rounded-3xl border border-[var(--border-tech)] bg-[var(--bg-surface)] p-7 sm:p-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="text-xs font-bold tracking-widest text-[var(--accent-creative-ink)] uppercase">
                Start a Conversation
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Ready to Build Your Next Platform or Visual Story?
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
                Partner with Veyomint across mobile &amp; web engineering, 2D/3D animation, or
                join a live Academy cohort.
              </p>

              <div className="mt-7 flex flex-wrap gap-3.5">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-creative)] px-6 py-3 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
                >
                  Start a Project <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/academy"
                  className="rounded-xl border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-6 py-3 text-sm font-semibold hover:bg-[var(--bg-surface-hover)]"
                >
                  Explore Academy
                </Link>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 lg:col-span-5">
              <p className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                Direct Contact &amp; Official Socials
              </p>
              <a
                href={`mailto:${settings.contact.businessEmail}`}
                className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-tech)]"
              >
                <Mail className="h-4 w-4 text-[var(--accent-tech-ink)]" aria-hidden="true" />
                {settings.contact.businessEmail}
              </a>
              <a
                href={`https://wa.me/${settings.contact.whatsappNumberInternational}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-creative)]"
              >
                <MessageSquare className="h-4 w-4 text-[var(--accent-creative-ink)]" aria-hidden="true" />
                WhatsApp: {settings.contact.whatsappDisplayNumber}
              </a>
              <SocialIconRow variant="pill" className="pt-1" />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
