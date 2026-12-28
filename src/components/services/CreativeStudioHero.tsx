import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { RollingText } from "@/components/motion/RollingText";
import { CREATIVE_STUDIO_VISUALS } from "@/modules/creative/creative-studio.visuals";

export function CreativeStudioHero({ afterHero }: { afterHero?: ReactNode }) {
  return (
    <header data-creative-hero className="pb-0">
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Services", href: "/services" },
            { label: "Animation Studio" },
          ]}
        />
      </div>

      <div className="tech-viewport-bleed mt-8 overflow-hidden border-y border-[var(--border-subtle)] lg:mt-10">
        <div className="creative-studio-hero-frame relative min-h-[28rem] overflow-hidden sm:min-h-[32rem] lg:min-h-[38rem]">
          <Image
            src={CREATIVE_STUDIO_VISUALS.heroFolklore}
            alt=""
            fill
            priority
            sizes="100vw"
            className="creative-studio-hero-photo object-cover"
          />
          <div aria-hidden="true" className="absolute inset-0 creative-studio-hero-vignette" />
          <div aria-hidden="true" className="absolute inset-0 creative-studio-hero-glow" />
          <div aria-hidden="true" className="absolute inset-0 tech-studio-hero-grain" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[var(--bg-canvas)] via-transparent to-[var(--bg-canvas)]/25 lg:from-transparent"
          />

          <div className="relative z-10 mx-auto flex min-h-[28rem] max-w-7xl flex-col justify-center px-4 py-14 sm:min-h-[32rem] sm:px-6 lg:min-h-[36rem] lg:px-8 lg:py-16">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-surface)_82%,transparent)] px-4 py-1.5 text-sm text-[var(--text-secondary)] backdrop-blur-sm">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--accent-creative)]" />
                Veyomint Animation Studio
              </p>
              <h1 className="mt-8 text-[2.75rem] leading-[1.04] font-bold tracking-[-0.04em] text-[var(--text-primary)] sm:text-6xl lg:text-[3.6rem]">
                2D animated films for YouTube channels and brands.
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-[var(--text-secondary)]">
                Custom characters, Hindi or English voice and lip-sync, and publish-ready video — from your script, a
                reference, or an idea.
              </p>
              <div className="mt-9 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center">
                <Link
                  href="#contact"
                  className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)] sm:px-6 sm:text-base"
                >
                  <RollingText>Request an animation quote</RollingText>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                <Link
                  href="#creative-featured"
                  className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[var(--border-medium)] bg-[color-mix(in_srgb,var(--bg-canvas)_55%,transparent)] px-4 text-sm font-semibold text-[var(--text-primary)] backdrop-blur-sm transition-colors hover:border-[var(--text-primary)] sm:px-6 sm:text-base"
                >
                  <RollingText>See featured work</RollingText>
                </Link>
              </div>
              <p className="mt-6 text-sm text-[var(--text-muted)]">
                Have a script, a reference video, or just an idea? Start there.
              </p>
            </div>
          </div>
        </div>
        {afterHero}
      </div>
    </header>
  );
}