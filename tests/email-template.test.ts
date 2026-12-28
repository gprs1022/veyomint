import { describe, expect, it } from "vitest";
import { renderVeyomintEmail } from "@/modules/cms/email-template";

describe("shared Veyomint HTML email template", () => {
  it("renders logo, brand name, socials, contact email, and CTA", () => {
    const html = renderVeyomintEmail({
      eyebrow: "Account Verification",
      title: "Verify your email",
      paragraphs: ["Welcome to Veyomint."],
      details: [{ label: "Reference", value: "ref-123" }],
      messageBox: { label: "Brief", content: "Need a 2D animated series." },
      cta: { label: "Verify Email", url: "https://veyomint.com/verify-email?token=abc" },
      note: "Link expires in 24 hours.",
    });

    expect(html).toContain("https://veyomint.com/logo.png");
    expect(html).toContain("Veyomint");
    expect(html).toContain("https://www.instagram.com/veyomint");
    expect(html).toContain("https://www.linkedin.com/company/veyomint");
    expect(html).toContain("veyomint@gmail.com");
    expect(html).toContain("ref-123");
    expect(html).toContain("Verify Email");
    expect(html).toContain("https://veyomint.com/verify-email?token=abc");
  });

  it("escapes user-supplied HTML and blocks javascript: URLs", () => {
    const html = renderVeyomintEmail({
      eyebrow: "New Lead",
      title: "Enquiry from <script>alert(1)</script>",
      paragraphs: ['Hello "world" & friends'],
      details: [{ label: "Site", value: "Click me", href: "javascript:alert(1)" }],
      messageBox: { label: "Message", content: "<img src=x onerror=alert(1)>" },
      cta: { label: "Bad CTA", url: "javascript:alert(2)" },
    });

    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).not.toContain("<img src=x onerror=alert(1)>");
    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;");
    expect(html).not.toContain("javascript:");
  });
});
