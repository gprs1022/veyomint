import type { Metadata } from "next";
import { ArrowUpRight, Mail, MessageSquare } from "lucide-react";
import { getBrandAndContactSettings } from "@/modules/cms/cms.repo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { PageHeader } from "@/components/layout/PageHeader";
import { CardArrow } from "@/components/home/SectionHeading";
import { ContactForm } from "@/components/cms/ContactForm";
import { SocialIconRow } from "@/components/layout/SocialLinks";
import { CreativeEnquiryPanel } from "@/components/services/CreativeEnquiryPanel";
import { shouldUseCreativeEnquiryWizard } from "@/modules/creative/creative-contact-route";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{
    studio?: string;
    service?: string;
    inquiryType?: string;
    buildType?: string;
    timeline?: string;
  }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const hasFilterParams = Boolean(
    params.studio || params.service || params.inquiryType || params.buildType || params.timeline,
  );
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
  if (params.studio === "technology") return "web";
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
  searchParams: Promise<{
    studio?: string;
    service?: string;
    inquiryType?: string;
    buildType?: string;
    timeline?: string;
  }>;
}) {
  const [params, { contact }] = await Promise.all([
    searchParams,
    getBrandAndContactSettings(),
  ]);

  const creativeWizard = shouldUseCreativeEnquiryWizard(params);

  if (creativeWizard) {
    return (
      <main className="mx-auto max-w-7xl overflow-x-clip px-4 pb-24 sm:px-6 lg:px-8">
        <PageHeader
          breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
          label="Animation studio"
          title={
            <>
              Tell us what
              <span className="block text-[var(--text-secondary)]">you want to create.</span>
            </>
          }
          lead="Three quick steps for your animation, writing, or production brief. We reply within 24–48 business hours."
        />
        <CreativeEnquiryPanel
          initialServiceSlug={params.service}
          sourcePath="/contact"
          showHeading={false}
        />
      </main>
    );
  }

  const defaultType = resolveDefaultInquiryType(params);
  const inquiryMessagePrefix =
    params.buildType || params.timeline
      ? [
          params.buildType ? `Build type: ${params.buildType.replace(/_/g, " ")}` : null,
          params.timeline ? `Timeline: ${params.timeline.replace(/_/g, " ")}` : null,
        ]
          .filter(Boolean)
          .join("\n")
      : "";
  const channels = [
    { icon: Mail, label: "Email", value: contact.businessEmail, href: `mailto:${contact.businessEmail}`, external: false },
    { icon: MessageSquare, label: "WhatsApp · Technology Studio", value: "+91 74711 78742", href: "https://wa.me/917471178742", external: true },
    { icon: MessageSquare, label: "WhatsApp · Creator Studio & Store", value: "+91 88158 28455", href: "https://wa.me/918815828455", external: true },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <PageHeader
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
        label="Start a project"
        title={
          <>
            Tell us what
            <span className="block text-[var(--text-secondary)]">you&apos;re building.</span>
          </>
        }
        lead="Share your app, web platform or animation requirements. We reply within 24–48 business hours."
      />

      <div className="grid gap-12 lg:grid-cols-12">
        <aside className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="font-[var(--font-jetbrains-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
              Direct lines
            </p>
            <ul className="mt-4 border-t border-[var(--border-subtle)]">
              {channels.map((channel) => (
                <li key={channel.href}>
                  <a
                    href={channel.href}
                    {...(channel.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex items-center gap-4 border-b border-[var(--border-subtle)] py-5"
                  >
                    <channel.icon
                      className="h-5 w-5 text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent-creative-ink)]"
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs text-[var(--text-muted)]">{channel.label}</span>
                      <span className="block truncate text-lg text-[var(--text-primary)]">{channel.value}</span>
                    </span>
                    <CardArrow>
                      <ArrowUpRight className="h-4 w-4" />
                    </CardArrow>
                  </a>
                </li>
              ))}
            </ul>
            <SocialIconRow variant="pill" className="mt-8" />
          </div>
        </aside>

        <section
          aria-label="Project inquiry form"
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-7"
        >
          <ContactForm
            defaultInquiryType={defaultType}
            defaultMessage={inquiryMessagePrefix}
            metadata={{
              studio: params.studio,
              serviceSlug: params.service,
              sourcePath: "/contact",
              buildType: params.buildType,
              timeline: params.timeline,
            }}
          />
        </section>
      </div>
    </main>
  );
}