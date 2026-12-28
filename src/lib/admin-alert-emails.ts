import { z } from "zod";
import { VEYOMINT_CONTACT_EMAIL } from "@/lib/contact-email";

/** Secondary Super Admin roster email (login + alerts). */
export const SANDEEP_SUPER_ADMIN_EMAIL = "sandeepsingh957528@gmail.com";

export const DEFAULT_ADMIN_ALERT_EMAILS: readonly string[] = [
  VEYOMINT_CONTACT_EMAIL,
  SANDEEP_SUPER_ADMIN_EMAIL,
];

const emailSchema = z.string().email();

/** Parses `ADMIN_ALERT_EMAILS` or `INQUIRY_NOTIFY_EMAILS` (comma-separated). */
export function parseAdminAlertEmails(
  raw = process.env.ADMIN_ALERT_EMAILS ?? process.env.INQUIRY_NOTIFY_EMAILS,
): string[] {
  const source = raw?.trim() ? raw : DEFAULT_ADMIN_ALERT_EMAILS.join(",");
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of source.split(",")) {
    const trimmed = part.trim().toLowerCase();
    if (!trimmed) continue;
    if (!emailSchema.safeParse(trimmed).success) continue;
    if (seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
  }
  return out.length > 0 ? out : [...DEFAULT_ADMIN_ALERT_EMAILS];
}

export function isSyntheticInquiryEmail(email: string | null | undefined): boolean {
  if (!email?.trim()) return true;
  const lower = email.trim().toLowerCase();
  return lower.startsWith("phone-only+") && lower.endsWith("@inquiries.veyomint.com");
}

/** Safe reply-to for inquiry alerts — never synthetic phone-only addresses. */
export function resolveInquiryReplyTo(contactEmail: unknown): string | undefined {
  if (typeof contactEmail !== "string") return undefined;
  const e = contactEmail.trim().toLowerCase();
  if (!e || isSyntheticInquiryEmail(e)) return undefined;
  return emailSchema.safeParse(e).success ? e : undefined;
}