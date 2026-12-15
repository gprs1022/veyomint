import { describe, expect, it } from "vitest";
import {
  constantTimeStringEqual,
  generateOpaqueToken,
  hashPassword,
  sha256Hex,
  verifyHmacSha256Hex,
  verifyPassword,
} from "@/lib/crypto";
import { createHmac } from "node:crypto";

describe("crypto utilities", () => {
  it("hashes and verifies passwords with scrypt", async () => {
    const hash = await hashPassword("Veyomint#2026");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("Veyomint#2026", hash)).toBe(true);
    expect(await verifyPassword("wrong-password", hash)).toBe(false);
  });

  it("generates opaque tokens matching sha256 digest", () => {
    const { rawToken, tokenHash } = generateOpaqueToken();
    expect(rawToken.length).toBeGreaterThan(20);
    expect(sha256Hex(rawToken)).toBe(tokenHash);
  });

  it("verifies HMAC-SHA256 hex signatures in constant time", () => {
    const payload = '{"event":"payment.captured"}';
    const secret = "webhook-secret-123";
    const sig = createHmac("sha256", secret).update(payload).digest("hex");

    expect(verifyHmacSha256Hex(payload, secret, sig)).toBe(true);
    expect(verifyHmacSha256Hex(payload, "wrong-secret", sig)).toBe(false);
    expect(constantTimeStringEqual("abc", "abc")).toBe(true);
    expect(constantTimeStringEqual("abc", "abcd")).toBe(false);
  });
});
