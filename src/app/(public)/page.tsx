import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Mail,
  MessageSquare,
  MessagesSquare,
  ShieldCheck,
  Video,
} from "lucide-react";
import { toSafeAssetUrl } from "@/lib/url";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqPageJsonLd } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getBrandAndContactSettings,
  getFeaturedCoursesPreview,
  getPublishedFaqs,
  getPublishedProducts,
  getPublishedProjects,
  getPublishedServices,
} from "@/modules/cms/cms.repo";
import { formatMinorCurrency } from "@/modules/cms/cms.types";
import { GsapScrollOrchestrator, RollingText } from "@/components/motion/MotionPrimitives";
import { HeroSection } from "@/components/home/HeroSection";
import { CardArrow, SectionHeading } from "@/components/home/SectionHeading";
import { DivisionCards } from "@/components/home/DivisionCards";
import { BrandStory } from "@/components/home/BrandStory";
import { HowWeWork } from "@/components/home/HowWeWork";
import {
  CreativeShowreelSpotlight,
  ProductDeviceShowcase,
} from "@/components/home/HomepageShowcases";
import { FaqAccordion } from "@/components/home/HomeInteractiveSections";
import { SocialIconRow } from "@/components/layout/SocialLinks";
import { HomeStudioInquiryPanel } from "@/components/home/HomeStudioInquiryPanel";

const SERVICE_LINK_LIMIT = 4;

const ACADEMY_FEATURES = [
  {
    icon: Video,
    title: "Live + recorded classes",
    desc: "Scheduled live sessions for every batch, with replays when you miss one.",
  },
  {
    icon: MessagesSquare,
    title: "Batch communities",
    desc: "Private WhatsApp and Telegram groups for your cohort and mentors.",
  },
  {
    icon: ShieldCheck,
    title: "Verified enrollment",
    desc: "Your dashboard unlocks as soon as the payment is confirmed on our server.",
  },
  {
    icon: Award,
    title: "Verifiable certificates",
    desc: "Every completion certificate carries a public link anyone can check.",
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

export const metadata: Metadata = buildPageMetadata({
  absoluteTitle: true,
  title: "Veyomint — Technology Company, Creative Studio & Academy",
  description:
    "Veyomint builds mobile apps, full-stack web platforms, AI automation, 2D/3D animation films, and industry training through Veyomint Academy across Delhi NCR, Madhya Pradesh, and India.",
  path: "/",
});

export default async function HomePage() {
  const [settings, services, products, projects, courses, faqs] = await Promise.all([
    getBrandAndContactSettings(),
    getPublishedServices(),
    getPublishedProducts(),
    getPublishedProjects(),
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

  const toServiceLinks = (studio: "TECHNOLOGY" | "CREATIVE") =>
    services
      .filter((s) => s.studio === studio)
      .slice(0, SERVICE_LINK_LIMIT)
      .map((s) => ({ label: s.title, href: `/services/${s.slug}` }));

  const creativeStill = creativeProductions[4] ?? creativeProductions[0];
  const divisions = [
    {
      num: "01",
      name: "Technology",
      summary:
        "Mobile apps, web platforms and practical AI, engineered with strict types, real databases and automated tests.",
      href: "/services/technology",
      imageUrl: products.find((p) => p.featureGraphic)?.featureGraphic ?? null,
      imageAlt: "Veyomint app on Google Play",
      links: toServiceLinks("TECHNOLOGY"),
    },
    {
      num: "02",
      name: "Creative Studio",
      summary:
        "Original 2D and 3D animation, character rigs and motion design for channels, brands and storytellers.",
      href: "/portfolio/animation",
      imageUrl: creativeStill?.coverImageUrl ?? null,
      imageAlt: creativeStill?.title ?? "Veyomint animation still",
      links: toServiceLinks("CREATIVE"),
    },
    {
      num: "03",
      name: "Academy",
      summary:
        "Live cohorts that teach the same production craft we use, with batch communities, classes and certificates.",
      href: "/academy",
      imageUrl: courses.find((c) => c.thumbnailUrl)?.thumbnailUrl ?? null,
      imageAlt: "Veyomint Academy course",
      links: courses.map((c) => ({ label: c.title, href: `/academy/courses/${c.slug}` })),
    },
  ];

  const showreel = creativeProductions[0];
  const heroStats = { projects: projects.length, products: products.length, courses: courses.length };

  return (
    <main>
      <JsonLd data={buildFaqPageJsonLd(faqs)} />
      <GsapScrollOrchestrator />

      <HeroSection
        stats={heroStats}
        showreelHref={showreel ? `/portfolio/${showreel.slug}` : "/portfolio/animation"}
      />

      {/* What we do: label + statement, then one card per division */}
      <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div data-gsap-reveal="" className="flex flex-wrap items-baseline justify-between gap-4">
            <p className="font-[var(--font-jetbrains-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
              What we do
            </p>
            <p className="text-sm text-[var(--text-muted)]">
              {settings.brand.name} — {settings.brand.positioning}
            </p>
          </div>
        </div>

        <div className="mt-16 px-4 sm:px-6 lg:px-8">
          <BrandStory story={settings.brand.story} />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mt-12">
            <DivisionCards divisions={divisions} />
          </div>
        </div>
      </section>

      {/* Selected work (hidden when nothing is published) */}
      {(creativeProductions.length > 0 || products.length > 0) && (
      <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
          <SectionHeading
            label="Selected work"
            title="What we have built."
            subtitle="Animation productions and live apps, made in-house."
            action={
              <Link
                href="/portfolio"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]"
              >
                <RollingText>View all work</RollingText>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />
          {creativeProductions.length > 0 && (
            <CreativeShowreelSpotlight productions={creativeProductions} />
          )}
          {products.length > 0 && <ProductDeviceShowcase products={products} />}
        </div>
      </section>
      )}

      {/* Academy: pitch + what a cohort includes, then featured courses */}
      <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <SectionHeading
                label="Veyomint Academy"
                title="Learn production craft in live cohorts."
                subtitle="Courses taught by the people who ship our apps and animation, with a batch that learns alongside you."
              />
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/academy"
                  className="group inline-flex h-11 items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-5 text-sm font-semibold text-[var(--text-inverse)]"
                >
                  <RollingText>Open the Academy</RollingText>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/academy/dashboard"
                  className="group inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <RollingText>Student login</RollingText>
                </Link>
              </div>
            </div>

            <ul
              data-gsap-stagger-group=""
              className="grid gap-px overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--border-subtle)] sm:grid-cols-2 lg:col-span-7"
            >
              {ACADEMY_FEATURES.map(({ icon: Icon, title, desc }) => (
                <li
                  key={title}
                  data-gsap-stagger-item=""
                  className="group/feat bg-[var(--bg-canvas)] p-6 transition-colors hover:bg-[var(--bg-surface-hover)] sm:p-8"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--accent-creative-ink)] transition-colors group-hover/feat:border-[var(--accent-creative)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-8 text-lg font-medium text-[var(--text-primary)]">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{desc}</p>
                </li>
              ))}
            </ul>
          </div>

          {courses.length > 0 && (
            <div
              data-gsap-stagger-group=""
              className={`mt-16 grid gap-5 md:grid-cols-2 ${courses.length >= 3 ? "lg:grid-cols-3" : ""}`}
            >
              {courses.map((course) => {
                const thumb = course.thumbnailUrl ? toSafeAssetUrl(course.thumbnailUrl) : null;
                return (
                  <Link
                    key={course.id}
                    data-gsap-stagger-item=""
                    href={`/academy/courses/${course.slug}`}
                    className="group flex flex-col overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] transition-colors hover:border-[var(--border-medium)]"
                  >
                    {thumb && (
                      <span className="relative block aspect-[16/9] overflow-hidden border-b border-[var(--border-subtle)]">
                        <Image
                          src={thumb}
                          alt=""
                          fill
                          sizes="(max-width: 768px) 100vw, 420px"
                          unoptimized={thumb.startsWith("http") || thumb.startsWith("/api/media/")}
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                        />
                      </span>
                    )}
                    <span className="flex flex-1 flex-col p-6">
                      <span className="flex items-center justify-between gap-2 text-xs">
                        <span className="rounded border border-[var(--border-subtle)] px-1.5 py-0.5 text-[var(--text-muted)]">
                          {course.level}
                        </span>
                        <span className="font-[var(--font-jetbrains-mono)] text-[var(--text-primary)]">
                          {formatMinorCurrency(course.priceMinor, course.currency)}
                        </span>
                      </span>
                      <span className="mt-4 text-lg font-medium text-[var(--text-primary)]">
                        {course.title}
                      </span>
                      <span className="mt-2 line-clamp-2 text-sm text-[var(--text-secondary)]">
                        {course.subtitle}
                      </span>
                      <span className="mt-auto flex items-center justify-between gap-4 pt-6 text-xs text-[var(--text-muted)]">
                        {course.durationLabel} · {course.scheduleSummary}
                        <CardArrow>
                          <ArrowRight className="h-4 w-4" />
                        </CardArrow>
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* How we work: pinned heading, scroll-linked stage list */}
      <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <SectionHeading
                label="How we work"
                title="One standard from brief to launch."
                subtitle="The same six stages for software and animation, so every project ships the same way."
              />
            </div>
          </div>
          <div className="lg:col-span-7">
            <HowWeWork stages={METHODOLOGY_STAGES} />
          </div>
        </div>
      </section>

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-20 lg:py-28">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-28">
                <SectionHeading
                  label="FAQ"
                  title="Questions before we start."
                  subtitle="Straight answers about our studios and how the Academy works."
                />
              </div>
            </div>
            <div className="lg:col-span-7">
              <FaqAccordion faqs={faqs} />
            </div>
          </div>
        </section>
      )}

      {/* Contact: pitch and direct lines on the left, inquiry form on the right */}
      <section id="inquiry" className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <SectionHeading
                label="Contact"
                title="Have a product or story to build?"
                subtitle="Tell us what you have in mind and which studio it is for."
              />

              <ul className="mt-10 border-t border-[var(--border-subtle)]">
                <li>
                  <a
                    href={`mailto:${settings.contact.businessEmail}`}
                    className="group flex items-center gap-4 border-b border-[var(--border-subtle)] py-5"
                  >
                    <Mail className="h-5 w-5 text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent-creative-ink)]" aria-hidden="true" />
                    <span className="flex-1">
                      <span className="block text-xs text-[var(--text-muted)]">Email</span>
                      <span className="block text-lg text-[var(--text-primary)]">
                        {settings.contact.businessEmail}
                      </span>
                    </span>
                    <CardArrow>
                      <ArrowUpRight className="h-4 w-4" />
                    </CardArrow>
                  </a>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${settings.contact.whatsappNumberInternational}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-4 border-b border-[var(--border-subtle)] py-5"
                  >
                    <MessageSquare className="h-5 w-5 text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent-creative-ink)]" aria-hidden="true" />
                    <span className="flex-1">
                      <span className="block text-xs text-[var(--text-muted)]">WhatsApp</span>
                      <span className="block text-lg text-[var(--text-primary)]">
                        {settings.contact.whatsappDisplayNumber}
                      </span>
                    </span>
                    <CardArrow>
                      <ArrowUpRight className="h-4 w-4" />
                    </CardArrow>
                  </a>
                </li>
              </ul>

              <SocialIconRow variant="pill" className="mt-6" />
            </div>
          </div>

          <div className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] p-6 sm:p-8 lg:col-span-7">
            <HomeStudioInquiryPanel />
          </div>
        </div>
      </section>
    </main>
  );
}
