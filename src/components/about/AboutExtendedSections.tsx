import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";

const VALUES = [
  {
    title: "Ship honest work",
    body: "Portfolio and marketing show only published, verifiable projects — no vanity metrics or fake logos.",
  },
  {
    title: "Own the stack",
    body: "TypeScript-strict engineering, PostgreSQL-first data, and accessible UI tokens clients can maintain.",
  },
  {
    title: "Creator-first craft",
    body: "Animation pipelines, Academy cohorts, and Store assets built for Indian YouTube storytellers going global.",
  },
  {
    title: "Clear contracts",
    body: "Milestone statements of work, licensing at checkout, and grievance-ready privacy terms.",
  },
];

export function AboutExtendedSections() {
  return (
  <>
    <section className="border-t border-[var(--border-subtle)] py-14 sm:py-16" aria-labelledby="about-two-engines">
      <h2 id="about-two-engines" className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
        Two engines, one studio
      </h2>
      <p className="mt-3 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">
        Veyomint pairs production software with character-driven storytelling — for founders who need both code and culture.
      </p>
      <div className="mt-8 grid min-w-0 gap-4 lg:grid-cols-2">
        <div className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] p-6 sm:p-8">
          <p className="font-[var(--font-jetbrains-mono)] text-xs text-[var(--text-muted)]">Engine 01</p>
          <h3 className="mt-2 text-xl font-semibold text-[var(--text-primary)]">Tech &amp; AI</h3>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            Mobile apps, Next.js platforms, admin CMS, Academy payments, and practical automation — engineered in Noida, delivered worldwide.
          </p>
          <Link
            href="/services/technology"
            className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--text-primary)] hover:underline"
          >
            Technology Studio
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] p-6 sm:p-8">
          <p className="font-[var(--font-jetbrains-mono)] text-xs text-[var(--text-muted)]">Engine 02</p>
          <h3 className="mt-2 text-xl font-semibold text-[var(--text-primary)]">Creator Studio &amp; Academy</h3>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            2D/3D animation packages, Creative Store assets, verified voice &amp; script talent, and cohort-based learning.
          </p>
          <div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold">
            <Link href="/services/creative" className="inline-flex min-h-11 items-center gap-2 hover:underline">
              Creator Studio
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/academy" className="inline-flex min-h-11 items-center gap-2 hover:underline">
              Academy
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>

    <section className="border-t border-[var(--border-subtle)] py-14 sm:py-16" aria-labelledby="about-people">
      <h2 id="about-people" className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
        People behind the work
      </h2>
      <p className="mt-3 max-w-2xl text-sm text-[var(--text-secondary)]">
        Meet the core team and verified creators we publish after review — no stock bios or invented clients.
      </p>
      <div className="mt-6 flex flex-wrap gap-4">
        <Link
          href="/team"
          className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border-subtle)] px-4 text-sm font-semibold hover:border-[var(--border-medium)]"
        >
          Team profiles
        </Link>
        <Link
          href="/store/creators"
          className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border-subtle)] px-4 text-sm font-semibold hover:border-[var(--border-medium)]"
        >
          Verified creators
        </Link>
      </div>
    </section>

    <section className="border-t border-[var(--border-subtle)] py-14 sm:py-16" aria-labelledby="about-values">
      <h2 id="about-values" className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
        How we operate
      </h2>
      <ul className="mt-8 grid min-w-0 gap-4 sm:grid-cols-2">
        {VALUES.map((v) => (
          <li key={v.title} className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] p-5">
            <h3 className="font-semibold text-[var(--text-primary)]">{v.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{v.body}</p>
          </li>
        ))}
      </ul>
    </section>

    <section className="border-t border-[var(--border-subtle)] py-10">
      <p className="inline-flex flex-wrap items-center gap-2 text-sm text-[var(--text-secondary)]">
        <MapPin className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
        Headquartered in India · serving clients in India, the US, the UK, and remote teams worldwide (IST / GMT / EST friendly calls).
      </p>
    </section>
  </>
  );
}