import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Code2,
  FolderKanban,
  GraduationCap,
  Play,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import { RollingText } from "@/components/motion/MotionPrimitives";

const DIVISIONS: Array<{ icon: LucideIcon; label: string; detail: string; href: string }> = [
  { icon: Code2, label: "Technology", detail: "Apps, SaaS & AI platforms", href: "/services/technology" },
  { icon: Box, label: "Creative Studio", detail: "2D/3D animation & motion", href: "/services/creative" },
  { icon: GraduationCap, label: "Academy", detail: "Cohort learning & upskilling", href: "/academy" },
];

/** Tools the studios actually ship with, named as text rather than shown as client logos. */
const TOOLKIT = ["Next.js", "Flutter", "PostgreSQL", "Kotlin", "Blender", "Adobe Animate", "After Effects"];

export interface HeroStats {
  projects: number;
  products: number;
  courses: number;
}

export function HeroSection({ stats, showreelHref }: { stats: HeroStats; showreelHref: string }) {
  const statItems = [
    { icon: FolderKanban, value: stats.projects, label: "Projects in portfolio" },
    { icon: Smartphone, value: stats.products, label: "Apps live on Play" },
    { icon: GraduationCap, value: stats.courses, label: "Academy courses" },
  ].filter((s) => s.value > 0);

  return (
    <section className="relative overflow-hidden border-b border-[var(--border-subtle)]">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 pt-12 pb-16 sm:px-6 md:pt-16 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:pt-20 lg:pb-20">
        {/* Copy */}
        <div className="lg:col-span-7">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-1.5 text-sm text-[var(--text-secondary)]">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--accent-creative)]" />
            Technology · Creative Studio · Academy
          </p>

          <h1 className="mt-8 text-[2.75rem] leading-[1.04] font-bold tracking-[-0.04em] text-[var(--text-primary)] sm:text-6xl lg:text-[3.6rem] xl:text-[4rem]">
            Engineering technology.
            <span className="block">
              Designing <em className="text-[var(--accent-creative-ink)]">experiences.</em>
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-relaxed text-[var(--text-secondary)]">
            Veyomint brings software engineering, artificial intelligence, creative production and
            professional education together to build meaningful digital experiences.
          </p>

          <div className="mt-9 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center">
            <Link
              href="/portfolio"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)] sm:px-6 sm:text-base"
            >
              <RollingText>Explore our work</RollingText>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href={showreelHref}
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-4 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--text-primary)] sm:px-6 sm:text-base"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <RollingText>Watch showreel</RollingText>
            </Link>
          </div>

          {statItems.length > 0 && (
            <dl className="mt-12 grid grid-cols-3 sm:flex sm:flex-wrap sm:gap-y-6">
              {statItems.map((s) => (
                <div
                  key={s.label}
                  className="flex items-center gap-3 border-l border-[var(--border-subtle)] px-4 first:border-l-0 first:pl-0 sm:px-6"
                >
                  <s.icon className="hidden h-5 w-5 shrink-0 text-[var(--text-muted)] sm:block" aria-hidden="true" />
                  <div className="flex flex-col-reverse">
                    <dt className="text-sm text-[var(--text-muted)]">{s.label}</dt>
                    <dd className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                      {s.value}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          )}
        </div>

        {/* Visual */}
        <figure className="relative lg:col-span-5">
          <div
            aria-hidden="true"
            className="hero-shape absolute -top-6 -left-6 h-[70%] w-[75%] rounded-[3rem] bg-[var(--accent-creative-bg)]"
          />
          <div
            aria-hidden="true"
            className="hero-shape hero-shape--late absolute -right-4 -bottom-6 h-[45%] w-[55%] rounded-[3rem] border border-[var(--border-creative)]"
          />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] rounded-tl-[7rem] rounded-br-[7rem] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] sm:aspect-[5/6]">
            <Image
              src="/home/hero-architecture.jpg"
              alt="Glass tower among trees"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 520px"
              className="hero-photo object-cover"
            />
          </div>
          <figcaption className="relative mt-3 text-right text-[11px] text-[var(--text-muted)]">
            Photo: AGC Glass Europe,{" "}
            <a
              href="https://creativecommons.org/licenses/by/2.0"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-[var(--text-primary)]"
            >
              CC BY 2.0
            </a>
          </figcaption>
        </figure>
      </div>

      {/* Toolkit strip */}
      <div className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]/40">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6 md:flex-row md:items-center md:gap-10 lg:px-8">
          <p className="shrink-0 font-[var(--font-jetbrains-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase md:border-r md:border-[var(--border-subtle)] md:pr-10">
            Our toolkit
          </p>
          <ul className="flex flex-1 flex-wrap items-center gap-x-6 gap-y-2 md:justify-between md:gap-x-8">
            {TOOLKIT.map((tool) => (
              <li key={tool} className="text-base font-semibold sm:text-lg tracking-[-0.02em] text-[var(--text-secondary)]">
                {tool}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Divisions */}
      <nav aria-label="Divisions" className="mx-auto grid max-w-7xl gap-4 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
        {DIVISIONS.map((d) => (
          <Link
            key={d.label}
            href={d.href}
            className="group flex items-center gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 transition-colors hover:border-[var(--border-creative)] hover:bg-[var(--accent-creative-bg)]"
          >
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors group-hover:border-[var(--border-creative)] group-hover:text-[var(--accent-creative-ink)]">
              <d.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-semibold text-[var(--text-primary)]">{d.label}</span>
              <span className="block text-sm text-[var(--text-muted)]">{d.detail}</span>
            </span>
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-medium)] text-[var(--text-secondary)] transition-colors group-hover:border-[var(--accent-creative)] group-hover:bg-[var(--accent-creative)] group-hover:text-[var(--text-inverse)]">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </nav>
    </section>
  );
}
