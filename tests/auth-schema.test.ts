import { CustomerRole } from "@prisma/client";
import { describe, expect, it } from "vitest";
import {
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  sanitizeCallbackUrl,
  verifyEmailSchema,
} from "@/modules/auth/auth.schema";

describe("auth schemas & open-redirect sanitization", () => {
  it("allows safe relative callback paths and rejects external/protocol-relative targets", () => {
    expect(sanitizeCallbackUrl("/academy/dashboard")).toBe("/academy/dashboard");
    expect(sanitizeCallbackUrl("/admin?tab=courses")).toBe("/admin?tab=courses");
    expect(sanitizeCallbackUrl("//evil.com")).toBe("/academy/dashboard");
    expect(sanitizeCallbackUrl("/\\evil.com")).toBe("/academy/dashboard");
    expect(sanitizeCallbackUrl("https://evil.com")).toBe("/academy/dashboard");
    expect(sanitizeCallbackUrl("javascript:alert(1)")).toBe("/academy/dashboard");
    expect(sanitizeCallbackUrl(undefined, "/admin")).toBe("/admin");
  });

  it("normalizes email casing on registration and login", () => {
    const reg = registerSchema.parse({
      name: "Pradeep Singh",
      email: "  Student@Veyomint.COM ",
      password: "strong-password-123",
      customerRole: CustomerRole.BOTH,
    });
    expect(reg.email).toBe("student@veyomint.com");

    const login = loginSchema.parse({
      email: "USER@VEYOMINT.COM",
      password: "secret",
    });
    expect(login.email).toBe("user@veyomint.com");

    const resend = resendVerificationSchema.parse({
      email: "  VerifyMe@Veyomint.com ",
    });
    expect(resend.email).toBe("verifyme@veyomint.com");

    expect(() => verifyEmailSchema.parse({ token: "short" })).toThrow();
    expect(verifyEmailSchema.parse({ token: "a".repeat(32) }).token).toBe("a".repeat(32));
  });
});
