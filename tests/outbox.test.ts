import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockSend, mockQueryRaw, mockOutboxUpdate } = vi.hoisted(() => ({
  mockSend: vi.fn(),
  mockQueryRaw: vi.fn(),
  mockOutboxUpdate: vi.fn(),
}));

vi.mock("resend", () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: {
      send: mockSend,
    },
  })),
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    $transaction: async (cb: (tx: unknown) => Promise<unknown>) =>
      cb({
        $queryRaw: (...args: unknown[]) => mockQueryRaw(...args),
      }),
    outboxJob: {
      update: (...args: unknown[]) => mockOutboxUpdate(...args),
    },
  },
}));

import {
  calculateBackoffSeconds,
  tryDispatchOutboxJobNow,
  verifyCronBearerHeader,
} from "@/modules/cms/outbox.service";

describe("outbox worker authorization and backoff", () => {
  const originalKey = process.env.RESEND_API_KEY;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    process.env.RESEND_API_KEY = originalKey;
  });

  it("requires valid Bearer CRON_SECRET in constant time", () => {
    expect(verifyCronBearerHeader("Bearer my-super-secret-cron-token", "my-super-secret-cron-token")).toBe(true);
    expect(verifyCronBearerHeader("Bearer wrong-token", "my-super-secret-cron-token")).toBe(false);
    expect(verifyCronBearerHeader("my-super-secret-cron-token", "my-super-secret-cron-token")).toBe(false);
    expect(verifyCronBearerHeader(null, "my-super-secret-cron-token")).toBe(false);
    expect(verifyCronBearerHeader("Bearer token", undefined)).toBe(false);
  });

  it("computes bounded exponential backoff intervals", () => {
    expect(calculateBackoffSeconds(1)).toBe(30);
    expect(calculateBackoffSeconds(2)).toBe(60);
    expect(calculateBackoffSeconds(3)).toBe(120);
    expect(calculateBackoffSeconds(10)).toBe(960);
  });

  it("retries outbox job when Resend returns an API error object instead of throwing", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    mockQueryRaw.mockResolvedValueOnce([
      {
        id: "job-1",
        job_type: "SEND_EMAIL_VERIFICATION",
        payload: {
          email: "student@example.com",
          name: "Student",
          verifyToken: "tok_1234567890abcdef",
        },
        attempts: 1,
        max_attempts: 5,
      },
    ]);
    mockSend.mockResolvedValueOnce({
      data: null,
      error: { name: "invalid_from_address", message: "Domain not verified" },
    });

    await tryDispatchOutboxJobNow("job-1");

    expect(mockOutboxUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "job-1" },
        data: expect.objectContaining({
          status: "PENDING",
          lastError: expect.stringContaining("Resend API error (invalid_from_address)"),
        }),
      }),
    );
  });
});
