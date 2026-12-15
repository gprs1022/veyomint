import { beforeEach, describe, expect, it } from "vitest";
import { enforceRateLimit, resetRateLimitBuckets } from "@/lib/rate-limit";
import { RateLimitedError } from "@/lib/http";

describe("sliding-window rate limiter", () => {
  beforeEach(() => {
    resetRateLimitBuckets();
  });

  it("allows up to limit requests and blocks subsequent ones until window expires", () => {
    const start = 1_000_000;
    expect(enforceRateLimit({ key: "k", limit: 2, windowMs: 60_000, now: start }).remaining).toBe(1);
    expect(enforceRateLimit({ key: "k", limit: 2, windowMs: 60_000, now: start + 1000 }).remaining).toBe(0);

    expect(() =>
      enforceRateLimit({ key: "k", limit: 2, windowMs: 60_000, now: start + 2000 }),
    ).toThrow(RateLimitedError);

    // After window slides past first attempt
    expect(
      enforceRateLimit({ key: "k", limit: 2, windowMs: 60_000, now: start + 60_001 }).remaining,
    ).toBe(0);
  });
});
