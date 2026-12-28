import { VEYOMINT_CONTACT_EMAIL } from "@/lib/contact-email";
import { VEYOMINT_OFFICIAL_SOCIALS } from "@/lib/social";

export const VEYOMINT_EMAIL_LOGO_URL = "https://veyomint.com/logo.png";
export const VEYOMINT_EMAIL_SITE_URL = "https://veyomint.com";

export interface EmailDetailRow {
  label: string;
  value: string;
  href?: string;
}

export interface VeyomintEmailTemplateInput {
  /** Short preheader text shown in inbox list previews */
  preheader?: string;
  /** Small uppercase eyebrow above the title */
  eyebrow: string;
  /** Main heading inside the card */
  title: string;
  /** Intro paragraphs (plain text; automatically escaped) */
  paragraphs: string[];
  /** Optional structured key/value summary table */
  details?: EmailDetailRow[];
  /** Optional multi-line message / brief box */
  messageBox?: {
    label: string;
    content: string;
  };
  /** Optional primary green CTA button */
  cta?: {
    label: string;
    url: string;
  };
  /** Optional note displayed below the CTA or details */
  note?: string;
  /** Optional site base URL for footer link (defaults to https://veyomint.com) */
  siteUrl?: string;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeHref(url: string): string | null {
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed) || /^mailto:/i.test(trimmed) || /^tel:/i.test(trimmed)) {
    return trimmed;
  }
  return null;
}

/**
 * Shared table-based HTML email shell used across ALL Veyomint emails:
 * signup verification, password reset, Academy enrollment, enquiry confirmations,
 * and Super Admin lead / job / role alerts.
 */
export function renderVeyomintEmail(input: VeyomintEmailTemplateInput): string {
  const siteUrl = safeHref(input.siteUrl ?? VEYOMINT_EMAIL_SITE_URL) ?? VEYOMINT_EMAIL_SITE_URL;
  const logoUrl = `${VEYOMINT_EMAIL_SITE_URL}/logo.png`;
  const year = new Date().getFullYear();

  const preheaderHtml = input.preheader
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(input.preheader)}</div>`
    : "";

  const paragraphsHtml = input.paragraphs
    .filter((p) => p.trim().length > 0)
    .map(
      (p) =>
        `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#d4d4d4;">${escapeHtml(p)}</p>`,
    )
    .join("");

  const detailRows = (input.details ?? []).filter((r) => r.value.trim().length > 0);
  const detailsHtml =
    detailRows.length > 0
      ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:20px 0;background-color:#101010;border:1px solid #262626;border-radius:10px;border-collapse:separate;">
          ${detailRows
            .map((row, idx) => {
              const borderTop = idx === 0 ? "" : "border-top:1px solid #222222;";
              const link = row.href ? safeHref(row.href) : null;
              const valHtml = link
                ? `<a href="${escapeHtml(link)}" style="color:#00d992;text-decoration:none;word-break:break-all;">${escapeHtml(row.value)}</a>`
                : escapeHtml(row.value);
              return `<tr>
                <td style="padding:10px 14px;${borderTop}font-size:12px;font-weight:600;color:#8f8f8f;width:140px;vertical-align:top;white-space:nowrap;">${escapeHtml(row.label)}</td>
                <td style="padding:10px 14px;${borderTop}font-size:13px;color:#f5f5f5;vertical-align:top;word-break:break-word;">${valHtml}</td>
              </tr>`;
            })
            .join("")}
        </table>`
      : "";

  const messageBoxHtml =
    input.messageBox && input.messageBox.content.trim().length > 0
      ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:20px 0;background-color:#101010;border:1px solid #262626;border-radius:10px;border-collapse:separate;">
          <tr>
            <td style="padding:14px 16px;">
              <div style="font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#8f8f8f;margin-bottom:8px;">${escapeHtml(input.messageBox.label)}</div>
              <div style="font-size:14px;line-height:1.6;color:#e5e5e5;white-space:pre-wrap;word-break:break-word;">${escapeHtml(input.messageBox.content)}</div>
            </td>
          </tr>
        </table>`
      : "";

  const ctaUrl = input.cta ? safeHref(input.cta.url) : null;
  const ctaHtml =
    input.cta && ctaUrl
      ? `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:24px 0 12px;">
          <tr>
            <td align="center" bgcolor="#00d992" style="border-radius:8px;">
              <a href="${escapeHtml(ctaUrl)}" target="_blank" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:600;color:#101010;text-decoration:none;border-radius:8px;">${escapeHtml(input.cta.label)}</a>
            </td>
          </tr>
        </table>
        <p style="margin:0 0 16px;font-size:12px;line-height:1.5;color:#737373;word-break:break-all;">
          Or open this link directly: <a href="${escapeHtml(ctaUrl)}" style="color:#00d992;text-decoration:underline;">${escapeHtml(ctaUrl)}</a>
        </p>`
      : "";

  const noteHtml = input.note
    ? `<p style="margin:16px 0 0;font-size:12px;line-height:1.6;color:#8f8f8f;">${escapeHtml(input.note)}</p>`
    : "";

  const socialLinksHtml = VEYOMINT_OFFICIAL_SOCIALS.map(
    (s) =>
      `<a href="${escapeHtml(s.href)}" target="_blank" style="color:#00d992;text-decoration:none;font-size:12px;font-weight:500;">${escapeHtml(s.label)}</a>`,
  ).join(`<span style="color:#404040;margin:0 10px;">&bull;</span>`);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="color-scheme" content="dark" />
  <title>${escapeHtml(input.title)} — Veyomint</title>
</head>
<body style="margin:0;padding:0;background-color:#0b0b0b;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,Helvetica,Arial,sans-serif;color:#f5f5f5;">
  ${preheaderHtml}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#0b0b0b;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#141414;border:1px solid #262626;border-radius:14px;overflow:hidden;border-collapse:separate;">
          <!-- Accent top bar -->
          <tr>
            <td style="height:3px;background-color:#00d992;font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <!-- Brand Header -->
          <tr>
            <td style="padding:24px 28px 18px;border-bottom:1px solid #222222;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="vertical-align:middle;">
                    <a href="${escapeHtml(siteUrl)}" target="_blank" style="text-decoration:none;color:#f5f5f5;">
                      <img src="${escapeHtml(logoUrl)}" width="32" height="32" alt="Veyomint" style="display:inline-block;vertical-align:middle;border-radius:6px;border:0;" />
                      <span style="display:inline-block;vertical-align:middle;margin-left:10px;font-size:18px;font-weight:700;letter-spacing:-0.02em;color:#f5f5f5;">Veyomint</span>
                    </a>
                  </td>
                  <td align="right" style="vertical-align:middle;font-size:11px;color:#737373;white-space:nowrap;">
                    Technology &middot; Creative &middot; Academy
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Main Body -->
          <tr>
            <td style="padding:28px;">
              <div style="font-size:11px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:#00d992;margin-bottom:10px;">${escapeHtml(input.eyebrow)}</div>
              <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;font-weight:700;color:#f5f5f5;letter-spacing:-0.01em;">${escapeHtml(input.title)}</h1>
              ${paragraphsHtml}
              ${detailsHtml}
              ${messageBoxHtml}
              ${ctaHtml}
              ${noteHtml}
            </td>
          </tr>
          <!-- Brand Footer -->
          <tr>
            <td style="padding:20px 28px;background-color:#101010;border-top:1px solid #222222;text-align:center;">
              <div style="margin-bottom:10px;">
                <a href="${escapeHtml(siteUrl)}" target="_blank" style="color:#00d992;text-decoration:none;font-size:12px;font-weight:500;">Website</a>
                <span style="color:#404040;margin:0 10px;">&bull;</span>
                ${socialLinksHtml}
                <span style="color:#404040;margin:0 10px;">&bull;</span>
                <a href="mailto:${escapeHtml(VEYOMINT_CONTACT_EMAIL)}" style="color:#00d992;text-decoration:none;font-size:12px;font-weight:500;">${escapeHtml(VEYOMINT_CONTACT_EMAIL)}</a>
              </div>
              <div style="font-size:11px;line-height:1.5;color:#666666;">
                &copy; ${year} Veyomint. Technology Company, Creative Studio &amp; Academy.
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
