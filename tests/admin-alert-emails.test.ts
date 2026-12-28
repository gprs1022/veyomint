import { describe, expect, it } from "vitest";
import {
  DEFAULT_ADMIN_ALERT_EMAILS,
  isSyntheticInquiryEmail,
  parseAdminAlertEmails,
  resolveInquiryReplyTo,
} from "@/lib/admin-alert-emails";
import { isResendSandboxFrom } from "@/lib/email-from";
import { buildInquiryAlertEmailText } from "@/modules/cms/outbox-email-bodies";

describe("email from / sandbox guard", () => {
  it("detects Resend sandbox From addresses", () => {
    expect(isResendSandboxFrom("onboarding@resend.dev")).toBe(true);
    expect(isResendSandboxFrom("Veyomint <noreply@veyomint.com>")).toBe(false);
  });
});

describe("admin alert emails", () => {
  it("defaults to both Super Admin inboxes", () => {
    expect(parseAdminAlertEmails("")).toEqual([...DEFAULT_ADMIN_ALERT_EMAILS]);
    expect(parseAdminAlertEmails(undefined)).toEqual([
      "veyomint@gmail.com",
      "sandeepsingh957528@gmail.com",
    ]);
  });

  it("deduplicates and trims comma-separated recipients", () => {
    expect(
      parseAdminAlertEmails(" sandeepsingh957528@gmail.com,veyomint@gmail.com ,sandeepsingh957528@gmail.com "),
    ).toEqual(["sandeepsingh957528@gmail.com", "veyomint@gmail.com"]);
  });

  it("skips invalid addresses", () => {
    expect(parseAdminAlertEmails("not-an-email,veyomint@gmail.com")).toEqual(["veyomint@gmail.com"]);
  });

  it("detects synthetic phone-only inquiry addresses", () => {
    expect(isSyntheticInquiryEmail("phone-only+919876543210@inquiries.veyomint.com")).toBe(true);
    expect(isSyntheticInquiryEmail("real.user@gmail.com")).toBe(false);
  });

  it("omits replyTo for synthetic contact emails", () => {
    expect(resolveInquiryReplyTo("phone-only+123@inquiries.veyomint.com")).toBeUndefined();
    expect(resolveInquiryReplyTo("client@example.com")).toBe("client@example.com");
  });

  it("builds inquiry alert body with full enquiry fields", () => {
    const text = buildInquiryAlertEmailText(
      {
        inquiryId: "uuid-1",
        inquiryType: "animation",
        name: "Rohan",
        contactEmail: "rohan@example.com",
        phone: "+91 98765 43210",
        budgetTier: "help_estimate",
        message: "Need a horror short.",
        metadata: {
          studio: "creative",
          creativeBrief: {
            projectPurpose: "youtube_narrative",
            genre: "horror_suspense",
            technique: "2d_character",
          },
        },
      },
      "https://veyomint.com",
    );
    expect(text).toContain("uuid-1");
    expect(text).toContain("Rohan");
    expect(text).toContain("+91 98765 43210");
    expect(text).toContain("Need a horror short.");
    expect(text).toContain("YouTube narrative");
    expect(text).toContain("Horror & Suspense");
  });
});