import type { Metadata } from "next";
import { Mail, MessageSquare } from "lucide-react";
import { getBrandAndContactSettings } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { ContactForm } from "@/components/cms/ContactForm";
import { SocialIconRow } from "@/components/layout/SocialLinks";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ studio?: string; service?: string; inquiryType?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const hasFilterParams = Boolean(params.studio || params.service || params.inquiryType);
  return buildPageMetadata({
    title: "Start a Project",
    description:
      "Contact Veyomint for mobile apps, Next.js + PostgreSQL platforms, AI automation, 2D/3D animation, or Academy questions.",
    path: "/contact",
    noIndex: hasFilterParams,
  });
}

function resolveDefaultInquiryType(params: {
  studio?: string;
  service?: string;
  inquiryType?: string;
}): string {
  if (params.inquiryType) return params.inquiryType;
  if (params.studio === "creative") return "animation";
  const svc = params.service?.toLowerCase() ?? "";
  if (svc.includes("anim") || svc.includes("motion") || svc.includes("creative") || svc.includes("rig")) {
    return "animation";
  }
  if (svc.includes("mobile") || svc.includes("flutter") || svc.includes("app")) {
    return "mobile";
  }
  if (svc.includes("ai") || svc.includes("auto")) {
    return "ai";
  }
  if (svc.includes("game")) {
    return "game";
  }
  if (svc.includes("academy") || svc.includes("course")) {
    return "academy";
  }
  return "web";
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ studio?: string; service?: string; inquiryType?: string }>;
}) {
  const [params, { contact }] = await Promise.all([
    searchParams,
    getBrandAndContactSettings(),
  ]);

  const defaultType = resolveDefaultInquiryType(params);

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} className="mb-6" />
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-creative-ink)]">
          Start a Project
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          Tell us what you&apos;re building
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          Share your app, web platform, or animation requirements. We reply within 24–48 business hours.
        </p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-7">
          <ContactForm
            defaultInquiryType={defaultType}
            metadata={{
              studio: params.studio,
              serviceSlug: params.service,
              sourcePath: "/contact",
            }}
          />
        </section>

        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-lg font-bold">Direct Channels</h2>
            <div className="mt-4 space-y-3 text-sm text-[var(--text-secondary)]">
              <a
                href={`mailto:${contact.businessEmail}`}
                className="flex items-center gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-3 hover:border-[var(--border-tech)]"
              >
                <Mail className="h-4 w-4 text-[var(--accent-tech-ink)]" aria-hidden="true" />
                <span>{contact.businessEmail}</span>
              </a>
              <a
                href="https://wa.me/917471178742"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-3 hover:border-[var(--border-tech)]"
              >
                <MessageSquare className="h-4 w-4 text-[var(--accent-tech-ink)]" aria-hidden="true" />
                <span>Technology Studio: +91 74711 78742</span>
              </a>
              <a
                href="https://wa.me/918815828455"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-3 hover:border-[var(--border-creative)]"
              >
                <MessageSquare className="h-4 w-4 text-[var(--accent-creative-ink)]" aria-hidden="true" />
                <span>Creator Studio &amp; Store: +91 88158 28455</span>
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-lg font-bold">Official Social Media</h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Connect with Veyomint on Instagram and LinkedIn.
            </p>
            <div className="mt-4">
              <SocialIconRow variant="card" />
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
