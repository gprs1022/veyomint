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

  it("sends inquiry alerts to multiple admin recipients without synthetic replyTo", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.ADMIN_ALERT_EMAILS = "veyomint@gmail.com,sandeepsingh957528@gmail.com";
    mockQueryRaw.mockResolvedValueOnce([
      {
        id: "job-inquiry",
        job_type: "SEND_INQUIRY_ALERT",
        payload: {
          inquiryId: "inq-1",
          name: "Visitor",
          contactEmail: "phone-only+999@inquiries.veyomint.com",
          inquiryType: "animation",
          message: "Brief text",
        },
        attempts: 1,
        max_attempts: 5,
      },
    ]);
    mockSend.mockResolvedValueOnce({ data: { id: "sent" }, error: null });
    mockOutboxUpdate.mockResolvedValueOnce({});

    await tryDispatchOutboxJobNow("job-inquiry");

    expect(mockSend).toHaveBeenCalledWith(
      expect.objectContaining({
        to: ["veyomint@gmail.com", "sandeepsingh957528@gmail.com"],
        replyTo: undefined,
        text: expect.stringContaining("inq-1"),
        html: expect.stringContaining("https://veyomint.com/logo.png"),
      }),
    );
  });

  it("sends branded confirmation email for real enquiry email and skips phone-only", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    mockQueryRaw.mockResolvedValueOnce([
      {
        id: "job-confirm-real",
        job_type: "SEND_INQUIRY_CONFIRMATION",
        payload: {
          inquiryId: "inq-2",
          name: "Aarav",
          contactEmail: "aarav@example.com",
          inquiryType: "technology",
          message: "Need a web app",
        },
        attempts: 1,
        max_attempts: 5,
      },
    ]);
    mockSend.mockResolvedValueOnce({ data: { id: "sent" }, error: null });
    mockOutboxUpdate.mockResolvedValueOnce({});

    await tryDispatchOutboxJobNow("job-confirm-real");

    expect(mockSend).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "aarav@example.com",
        text: expect.stringContaining("inq-2"),
        html: expect.stringContaining("https://www.instagram.com/veyomint"),
      }),
    );

    vi.clearAllMocks();
    mockQueryRaw.mockResolvedValueOnce([
      {
        id: "job-confirm-phone",
        job_type: "SEND_INQUIRY_CONFIRMATION",
        payload: {
          inquiryId: "inq-3",
          name: "Visitor",
          contactEmail: "phone-only+999@inquiries.veyomint.com",
          inquiryType: "technology",
        },
        attempts: 1,
        max_attempts: 5,
      },
    ]);
    mockOutboxUpdate.mockResolvedValueOnce({});

    await tryDispatchOutboxJobNow("job-confirm-phone");

    expect(mockSend).not.toHaveBeenCalled();
  });

  it("sends branded HTML on signup verification emails", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    mockQueryRaw.mockResolvedValueOnce([
      {
        id: "job-verify-html",
        job_type: "SEND_EMAIL_VERIFICATION",
        payload: {
          email: "newuser@example.com",
          name: "Riya",
          verifyToken: "tok_abcdef123456",
        },
        attempts: 1,
        max_attempts: 5,
      },
    ]);
    mockSend.mockResolvedValueOnce({ data: { id: "sent" }, error: null });
    mockOutboxUpdate.mockResolvedValueOnce({});

    await tryDispatchOutboxJobNow("job-verify-html");

    expect(mockSend).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "newuser@example.com",
        html: expect.stringContaining("Verify Email Address"),
      }),
    );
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
