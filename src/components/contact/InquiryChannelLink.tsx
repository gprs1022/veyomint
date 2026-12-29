import type { ReactNode } from "react";
import { MailChannelIcon, WhatsAppIcon } from "@/components/contact/ContactChannelIcons";
import { VEYOMINT_CONTACT_EMAIL } from "@/lib/contact-email";

export const INQUIRY_OUTLINE_BUTTON_CLASS =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[var(--border-medium)] px-4 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-canvas)]";

type InquiryChannelLinkProps = {
  channel: "whatsapp" | "email";
  href: string;
  children: ReactNode;
  className?: string;
};

export function InquiryChannelLink({ channel, href, children, className = "" }: InquiryChannelLinkProps) {
  const external = channel === "whatsapp";
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`${INQUIRY_OUTLINE_BUTTON_CLASS} ${className}`.trim()}
    >
      {channel === "whatsapp" ? (
        <WhatsAppIcon className="h-4 w-4 shrink-0 text-[var(--brand-whatsapp)]" />
      ) : (
        <MailChannelIcon className="h-4 w-4 shrink-0 text-[var(--accent-creative-ink)]" />
      )}
      {children}
    </a>
  );
}

export function InquiryWhatsAppEmailRow({
  whatsappHref,
  email = VEYOMINT_CONTACT_EMAIL,
  whatsappLabel = "Chat on WhatsApp",
  emailLabel = "Email",
  className = "",
}: {
  whatsappHref: string;
  email?: string;
  whatsappLabel?: ReactNode;
  emailLabel?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap gap-3 ${className}`.trim()}>
      <InquiryChannelLink channel="whatsapp" href={whatsappHref}>
        {whatsappLabel}
      </InquiryChannelLink>
      <InquiryChannelLink channel="email" href={`mailto:${email}`}>
        {emailLabel}
      </InquiryChannelLink>
    </div>
  );
}