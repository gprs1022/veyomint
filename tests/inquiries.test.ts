import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  createInquirySchema,
  createJobApplicationSchema,
} from "@/modules/cms/inquiries.schema";

const mockTx = {
  contactInquiry: { create: vi.fn() },
  outboxJob: { create: vi.fn() },
  jobApplication: { create: vi.fn() },
};

vi.mock("@/lib/db", () => ({
  prisma: {
    $transaction: (fn: (tx: typeof mockTx) => unknown) => fn(mockTx),
    jobPosting: { findFirst: vi.fn() },
  },
}));

const mockTryDispatch = vi.fn().mockResolvedValue(undefined);

vi.mock("@/modules/cms/outbox.service", () => ({
  tryDispatchOutboxJobNow: (...args: unknown[]) => mockTryDispatch(...args),
}));

import { submitContactInquiry } from "@/modules/cms/inquiries.service";

describe("inquiries & careers validation + transactional persistence", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects unsafe javascript: portfolio URLs", () => {
    const parsed = createJobApplicationSchema.safeParse({
      applicantName: "Test Candidate",
      applicantEmail: "candidate@example.com",
      portfolioUrl: "javascript:alert(1)",
    });
    expect(parsed.success).toBe(false);
  });

  it("persists inquiry and enqueues outbox alert in one transaction", async () => {
    mockTx.contactInquiry.create.mockResolvedValue({
      id: "inq-1",
      createdAt: new Date("2026-12-15T12:00:00Z"),
    });
    mockTx.outboxJob.create.mockResolvedValue({ id: "job-1" });

    const input = createInquirySchema.parse({
      name: "Rohan",
      email: "ROHAN@example.com",
      inquiryType: "web",
      message: "Need a Next.js and PostgreSQL web platform for our studio.",
    });

    const result = await submitContactInquiry(input);
    expect(result.inquiryId).toBe("inq-1");
    expect(mockTx.contactInquiry.create).toHaveBeenCalledTimes(1);
    expect(mockTx.outboxJob.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        jobType: "SEND_INQUIRY_ALERT",
      }),
      select: { id: true },
    });
    expect(mockTryDispatch).toHaveBeenCalledWith("job-1");
  });

  it("discards honeypot submissions without touching PostgreSQL", async () => {
    const input = createInquirySchema.parse({
      name: "Bot",
      email: "bot@example.com",
      inquiryType: "web",
      message: "Automated spam inquiry content here.",
      website: "https://spam.example",
    });

    const result = await submitContactInquiry(input);
    expect(result.inquiryId).toBe("accepted");
    expect(mockTx.contactInquiry.create).not.toHaveBeenCalled();
  });
});
