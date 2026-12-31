import type { ReactNode } from "react";
import { OptimizedImage } from "@/components/shared/OptimizedImage";
import { Award, MessagesSquare, Video } from "lucide-react";
import { AUTH_VISUALS } from "@/modules/auth/auth.visuals";

const POINTS = [
  { icon: Video, text: "Live and recorded classes for every batch" },
  { icon: MessagesSquare, text: "Private WhatsApp and Telegram communities" },
  { icon: Award, text: "Verifiable certificates when you finish" },
];

/**
 * Split layout for sign-in, sign-up and password pages: a studio still with what the
 * account unlocks on the left (desktop only), the form on the right.
 */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main className="mx-auto grid min-h-[calc(100dvh-73px)] max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-14">
      <aside className="relative hidden overflow-hidden rounded-[2rem] border border-[var(--border-subtle)] lg:block">
        <OptimizedImage
          src={AUTH_VISUALS.academyAside}
          alt=""
          imageType="background"
          fill
          priority
          sizes="640px"
          className="hero-photo object-cover object-[50%_22%]"
        />
        <div aria-hidden="true" className="auth-shell__scrim absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 p-10">
          <p className="font-[var(--font-jetbrains-mono)] text-xs tracking-wider text-white/70 uppercase">
            Veyomint Academy
          </p>
          <p className="mt-4 max-w-md text-3xl leading-[1.15] font-semibold tracking-[-0.02em] text-white">
            Learn the craft from the studio that ships it.
          </p>
          <ul className="mt-8 space-y-3">
            {POINTS.map((p) => (
              <li key={p.text} className="flex items-center gap-3 text-sm text-white/85">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 backdrop-blur">
                  <p.icon className="h-4 w-4" aria-hidden="true" />
                </span>
                {p.text}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <section className="flex flex-col justify-center">
        <div className="mx-auto w-full max-w-md">
          <h1 className="text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">{subtitle}</p>
          )}
          <div className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
            {children}
          </div>
          {footer && <div className="mt-6 text-center text-sm text-[var(--text-muted)]">{footer}</div>}
        </div>
      </section>
    </main>
  );
}
