import {
  renderVeyomintEmail,
  type EmailDetailRow,
} from "@/modules/cms/email-template";
import {
  DELIVERABLE_LABELS,
  GENRE_LABELS,
  LANGUAGE_LABELS,
  PROJECT_PURPOSE_LABELS,
  TECHNIQUE_LABELS,
} from "@/modules/creative/creative-enquiry.options";

function humanizeKey(key: string): string {
  const spaced = key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .toLowerCase();
  return spaced ? spaced.charAt(0).toUpperCase() + spaced.slice(1) : key;
}

function labelMap(map: Record<string, string>, key: unknown): string {
  if (key === undefined || key === null || key === "") return "";
  const s = String(key);
  if (map[s]) return map[s];
  return humanizeKey(s);
}

function phoneHref(raw: string): string | undefined {
  const cleaned = raw.replace(/[^\d+]/g, "");
  return cleaned.length >= 6 ? `tel:${cleaned}` : undefined;
}

function collectMetadataEntries(metadata: unknown): EmailDetailRow[] {
  if (metadata === undefined || metadata === null || typeof metadata !== "object") {
    return [];
  }
  const obj = metadata as Record<string, unknown>;
  const rows: EmailDetailRow[] = [];

  const brief = obj.creativeBrief;
  if (brief && typeof brief === "object" && !Array.isArray(brief)) {
    const b = brief as Record<string, unknown>;
    if (b.technique) {
      rows.push({ label: "Technique", value: labelMap(TECHNIQUE_LABELS, b.technique) });
    }
    if (b.projectPurpose) {
      rows.push({
        label: "Project format",
        value: labelMap(PROJECT_PURPOSE_LABELS, b.projectPurpose),
      });
    }
    if (b.genre) {
      rows.push({ label: "Story genre", value: labelMap(GENRE_LABELS, b.genre) });
    }
    if (b.language) {
      rows.push({ label: "Language", value: labelMap(LANGUAGE_LABELS, b.language) });
    }
    if (Array.isArray(b.deliverables) && b.deliverables.length > 0) {
      rows.push({
        label: "Deliverables",
        value: b.deliverables.map((d) => labelMap(DELIVERABLE_LABELS, d)).join(", "),
      });
    }
    for (const [k, v] of Object.entries(b)) {
      if (
        ["technique", "projectPurpose", "genre", "language", "deliverables"].includes(k) ||
        v === undefined ||
        v === "" ||
        (Array.isArray(v) && v.length === 0)
      ) {
        continue;
      }
      rows.push({
        label: humanizeKey(k),
        value: Array.isArray(v) ? v.join(", ") : String(v),
      });
    }
  }

  const metaSansBrief = { ...obj };
  delete metaSansBrief.creativeBrief;
  if (Object.keys(metaSansBrief).length > 0) {
    rows.push({
      label: "Extra metadata",
      value: JSON.stringify(metaSansBrief),
    });
  }

  return rows;
}

function formatMetadataBlock(metadata: unknown): string {
  const rows = collectMetadataEntries(metadata);
  if (rows.length === 0) {
    if (metadata === undefined || metadata === null) return "(none)";
    if (typeof metadata !== "object") return String(metadata);
    return JSON.stringify(metadata, null, 2);
  }
  return rows.map((r) => `  ${r.label}: ${r.value}`).join("\n");
}

function displayEmail(raw: unknown): string {
  if (!raw) return "(not provided)";
  const s = String(raw).trim();
  if (!s || s.endsWith("@inquiries.veyomint.com")) return "(phone only)";
  return s;
}

export function buildInquiryAlertEmailText(
  data: Record<string, unknown>,
  appUrl: string,
): string {
  const inquiryId = String(data.inquiryId ?? "");
  const inquiryType = String(data.inquiryType ?? "Inquiry");
  const name = String(data.name ?? "");
  const contactEmail = displayEmail(data.contactEmail ?? data.email);
  const phone = data.phone ?? "";
  const budgetTier = data.budgetTier ?? "";
  const message = String(data.message ?? "");

  return [
    "New Veyomint enquiry",
    "─────────────────────",
    `ID: ${inquiryId}`,
    `Type: ${inquiryType}`,
    `Name: ${name}`,
    `Email: ${contactEmail}`,
    `Phone / WhatsApp: ${phone ? String(phone) : "(not provided)"}`,
    `Budget tier: ${budgetTier ? String(budgetTier) : "(not set)"}`,
    "",
    "Message / brief:",
    message || "(empty)",
    "",
    "Metadata:",
    formatMetadataBlock(data.metadata),
    "",
    `Admin: ${appUrl}/admin/cms`,
  ].join("\n");
}

export function buildInquiryAlertEmailHtml(
  data: Record<string, unknown>,
  appUrl: string,
): string {
  const inquiryId = String(data.inquiryId ?? "");
  const inquiryType = String(data.inquiryType ?? "Inquiry");
  const name = String(data.name ?? "Visitor");
  const rawEmail = data.contactEmail ?? data.email;
  const contactEmail = displayEmail(rawEmail);
  const phone = data.phone ? String(data.phone) : "(not provided)";
  const budgetTier = data.budgetTier ? String(data.budgetTier) : "(not set)";
  const message = String(data.message ?? "");

  const details: EmailDetailRow[] = [
    { label: "Reference ID", value: inquiryId },
    { label: "Type", value: inquiryType },
    { label: "Name", value: name },
    {
      label: "Email",
      value: contactEmail,
      href:
        contactEmail.includes("@") && !contactEmail.startsWith("(")
          ? `mailto:${contactEmail}`
          : undefined,
    },
    {
      label: "Phone / WhatsApp",
      value: phone,
      href: phone.startsWith("(") ? undefined : phoneHref(phone),
    },
    { label: "Budget tier", value: budgetTier },
    ...collectMetadataEntries(data.metadata),
  ];

  return renderVeyomintEmail({
    preheader: `New ${inquiryType} enquiry from ${name}`,
    eyebrow: "New Lead Alert",
    title: `${inquiryType} from ${name}`,
    paragraphs: [
      "A new enquiry was submitted on Veyomint. Review the details below or open the Admin CMS to follow up.",
    ],
    details,
    messageBox: message
      ? { label: "Message / Brief", content: message }
      : undefined,
    cta: {
      label: "Review in Admin CMS",
      url: `${appUrl}/admin/cms`,
    },
    siteUrl: appUrl,
  });
}

export function buildInquiryConfirmationEmailText(
  data: Record<string, unknown>,
  appUrl: string,
): string {
  const name = String(data.name ?? "there");
  const inquiryId = String(data.inquiryId ?? "");
  const inquiryType = String(data.inquiryType ?? "Inquiry");
  const budgetTier = data.budgetTier ? String(data.budgetTier) : "";
  const message = String(data.message ?? "");

  return [
    `Hi ${name},`,
    "",
    "Thanks for reaching out to Veyomint. We have received your enquiry and our team will reply within 24–48 business hours.",
    "",
    `Reference ID: ${inquiryId}`,
    `Enquiry Type: ${inquiryType}`,
    budgetTier ? `Budget Tier: ${budgetTier}` : "",
    "",
    message ? `Your message:\n${message}` : "",
    "",
    `Explore Veyomint: ${appUrl}`,
  ]
    .filter((line, i, arr) => !(line === "" && arr[i - 1] === ""))
    .join("\n");
}

export function buildInquiryConfirmationEmailHtml(
  data: Record<string, unknown>,
  appUrl: string,
): string {
  const name = String(data.name ?? "there");
  const inquiryId = String(data.inquiryId ?? "");
  const inquiryType = String(data.inquiryType ?? "Inquiry");
  const phone = data.phone ? String(data.phone) : "";
  const budgetTier = data.budgetTier ? String(data.budgetTier) : "";
  const message = String(data.message ?? "");

  const details: EmailDetailRow[] = [
    { label: "Reference ID", value: inquiryId },
    { label: "Enquiry type", value: inquiryType },
    ...(phone
      ? [{ label: "Phone / WhatsApp", value: phone, href: phoneHref(phone) }]
      : []),
    ...(budgetTier ? [{ label: "Budget tier", value: budgetTier }] : []),
  ];

  return renderVeyomintEmail({
    preheader: `We received your Veyomint enquiry (${inquiryId})`,
    eyebrow: "Enquiry Received",
    title: `Thanks for reaching out, ${name}.`,
    paragraphs: [
      "We have received your enquiry and our team will review it shortly. You can expect a response within 24–48 business hours.",
      "Keep your reference ID below handy if you reply to this email.",
    ],
    details,
    messageBox: message
      ? { label: "Summary of your brief", content: message }
      : undefined,
    cta: {
      label: "Visit Veyomint",
      url: appUrl,
    },
    note: "If you did not submit this enquiry, you can safely ignore this email.",
    siteUrl: appUrl,
  });
}

export function buildJobApplicationAlertEmailText(
  data: Record<string, unknown>,
  appUrl: string,
): string {
  return [
    "New careers application",
    "─────────────────────",
    `Application ID: ${String(data.applicationId ?? "")}`,
    `Role: ${String(data.jobTitle ?? "")}`,
    `Name: ${String(data.applicantName ?? "")}`,
    `Email: ${String(data.applicantEmail ?? "")}`,
    `Portfolio: ${data.portfolioUrl ? String(data.portfolioUrl) : "(not provided)"}`,
    "",
    "Message:",
    String(data.message ?? "(empty)"),
    "",
    `Admin: ${appUrl}/admin/cms`,
  ].join("\n");
}

export function buildJobApplicationAlertEmailHtml(
  data: Record<string, unknown>,
  appUrl: string,
): string {
  const jobTitle = String(data.jobTitle ?? "Role");
  const applicantName = String(data.applicantName ?? "Applicant");
  const applicantEmail = String(data.applicantEmail ?? "");
  const portfolioUrl = data.portfolioUrl ? String(data.portfolioUrl) : "";
  const message = String(data.message ?? "");

  return renderVeyomintEmail({
    preheader: `New careers application for ${jobTitle} from ${applicantName}`,
    eyebrow: "Careers Alert",
    title: `Application for ${jobTitle}`,
    paragraphs: [
      `${applicantName} applied for the ${jobTitle} opening on Veyomint Careers.`,
    ],
    details: [
      { label: "Application ID", value: String(data.applicationId ?? "") },
      { label: "Role", value: jobTitle },
      { label: "Name", value: applicantName },
      {
        label: "Email",
        value: applicantEmail || "(not provided)",
        href: applicantEmail ? `mailto:${applicantEmail}` : undefined,
      },
      {
        label: "Portfolio",
        value: portfolioUrl || "(not provided)",
        href: portfolioUrl || undefined,
      },
    ],
    messageBox: message
      ? { label: "Applicant Message", content: message }
      : undefined,
    cta: {
      label: "Review in Admin CMS",
      url: `${appUrl}/admin/cms`,
    },
    siteUrl: appUrl,
  });
}

export function buildRoleApplicationAlertEmailText(
  data: Record<string, unknown>,
  appUrl: string,
): string {
  return [
    "New capability / role application",
    "─────────────────────",
    `Application ID: ${String(data.applicationId ?? "")}`,
    `Capability: ${String(data.capability ?? "")}`,
    `User: ${String(data.applicantName ?? "")} <${String(data.applicantEmail ?? "")}>`,
    "",
    "Payload:",
    JSON.stringify(data.payload ?? {}, null, 2),
    "",
    `Review applications: ${appUrl}/super-admin · ${appUrl}/admin`,
  ].join("\n");
}

export function buildRoleApplicationAlertEmailHtml(
  data: Record<string, unknown>,
  appUrl: string,
): string {
  const capability = String(data.capability ?? "Capability");
  const applicantName = String(data.applicantName ?? "User");
  const applicantEmail = String(data.applicantEmail ?? "");
  const payloadText = JSON.stringify(data.payload ?? {}, null, 2);

  return renderVeyomintEmail({
    preheader: `New ${capability} role application from ${applicantName}`,
    eyebrow: "Role Application Alert",
    title: `${capability} request from ${applicantName}`,
    paragraphs: [
      "A logged-in user requested a new platform capability on Veyomint.",
    ],
    details: [
      { label: "Application ID", value: String(data.applicationId ?? "") },
      { label: "Capability", value: capability },
      { label: "User", value: applicantName },
      {
        label: "Email",
        value: applicantEmail || "(not provided)",
        href: applicantEmail ? `mailto:${applicantEmail}` : undefined,
      },
    ],
    messageBox: {
      label: "Submitted Payload",
      content: payloadText,
    },
    cta: {
      label: "Open Admin Panel",
      url: `${appUrl}/admin`,
    },
    siteUrl: appUrl,
  });
}

export function buildEmailVerificationEmailHtml(params: {
  name: string;
  verifyUrl: string;
  appUrl: string;
}): string {
  return renderVeyomintEmail({
    preheader: "Verify your email address to activate your Veyomint account",
    eyebrow: "Account Verification",
    title: "Verify your email address",
    paragraphs: [
      `Hi ${params.name},`,
      "Welcome to Veyomint! Confirm your email address to activate your account and sign in.",
    ],
    cta: {
      label: "Verify Email Address",
      url: params.verifyUrl,
    },
    note: "This link is valid for 24 hours. If you did not create a Veyomint account, you can safely ignore this email.",
    siteUrl: params.appUrl,
  });
}

export function buildPasswordResetEmailHtml(params: {
  resetUrl: string;
  appUrl: string;
}): string {
  return renderVeyomintEmail({
    preheader: "Reset your Veyomint account password",
    eyebrow: "Account Security",
    title: "Reset your password",
    paragraphs: [
      "We received a request to reset the password for your Veyomint account.",
      "Click the button below to choose a new password.",
    ],
    cta: {
      label: "Reset Password",
      url: params.resetUrl,
    },
    note: "This single-use link expires in 1 hour. If you did not request a password reset, you can safely ignore this email.",
    siteUrl: params.appUrl,
  });
}

export function buildEnrollmentEmailHtml(params: {
  courseTitle: string;
  receiptNumber: string;
  dashboardUrl: string;
  appUrl: string;
}): string {
  return renderVeyomintEmail({
    preheader: `Enrollment confirmed for ${params.courseTitle}`,
    eyebrow: "Veyomint Academy",
    title: `You're enrolled in ${params.courseTitle}!`,
    paragraphs: [
      "Your payment has been verified and your Academy access is now unlocked.",
      "Head to your dashboard to join the WhatsApp & Telegram communities and view your class schedule.",
    ],
    details: [
      { label: "Course", value: params.courseTitle },
      { label: "Receipt", value: params.receiptNumber || "(pending)" },
    ],
    cta: {
      label: "Open Academy Dashboard",
      url: params.dashboardUrl,
    },
    note: "Need help? Reply directly to this email and our Academy team will assist you.",
    siteUrl: params.appUrl,
  });
}
