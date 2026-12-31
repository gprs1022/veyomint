import { beforeEach, describe, expect, it, vi } from "vitest";
import { createHmac } from "node:crypto";
import { OrderStatus } from "@prisma/client";
import {
  getRazorpayKeyMode,
  isRazorpayConfigured,
  RazorpayPaymentProvider,
} from "@/modules/billing/payment-provider";
import { UnauthorizedError, ValidationError } from "@/lib/http";

const mockTx = {
  $queryRaw: vi.fn(),
  paymentEvent: { upsert: vi.fn() },
  order: { update: vi.fn(), updateMany: vi.fn() },
  enrollment: { findUnique: vi.fn(), upsert: vi.fn() },
  feeInvoice: { upsert: vi.fn() },
  user: { findUnique: vi.fn() },
  outboxJob: { create: vi.fn() },
};

vi.mock("@/lib/db", () => ({
  prisma: {
    $transaction: (fn: (tx: typeof mockTx) => unknown) => fn(mockTx),
    order: { findUnique: vi.fn() },
  },
}));

import { fulfillPaidOrder } from "@/modules/billing/billing.service";
import { handleRazorpayWebhook, MAX_WEBHOOK_BYTES } from "@/modules/billing/webhook.service";

describe("billing, HMAC verification & fulfillment idempotency", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("detects Razorpay Test Mode, Live Mode, and unconfigured state accurately", () => {
    expect(getRazorpayKeyMode("")).toBe("unconfigured");
    expect(getRazorpayKeyMode("rzp_test_abc123")).toBe("test");
    expect(getRazorpayKeyMode("rzp_live_xyz789")).toBe("live");
    expect(getRazorpayKeyMode("rzp_unknown_key")).toBe("unconfigured");
    expect(isRazorpayConfigured("", "")).toBe(false);
    expect(isRazorpayConfigured("rzp_test_abc123", "")).toBe(false);
    expect(isRazorpayConfigured("rzp_test_abc123", "secret_123")).toBe(true);
  });

  it("verifies Razorpay checkout and webhook HMAC-SHA256 signatures", () => {
    const provider = new RazorpayPaymentProvider({
      keyId: "rzp_test_123",
      keySecret: "checkout_secret_xyz",
      webhookSecret: "webhook_secret_abc",
    });

    const checkoutSig = createHmac("sha256", "checkout_secret_xyz")
      .update("order_111|pay_222")
      .digest("hex");
    expect(
      provider.verifyCheckoutSignature({
        providerOrderId: "order_111",
        providerPaymentId: "pay_222",
        signature: checkoutSig,
      }),
    ).toBe(true);
    expect(
      provider.verifyCheckoutSignature({
        providerOrderId: "order_111",
        providerPaymentId: "pay_222",
        signature: "tampered_signature_000000",
      }),
    ).toBe(false);

    const rawBody = JSON.stringify({ event: "payment.captured" });
    const webhookSig = createHmac("sha256", "webhook_secret_abc")
      .update(rawBody)
      .digest("hex");
    expect(provider.verifyWebhookSignature(rawBody, webhookSig)).toBe(true);
    expect(provider.verifyWebhookSignature(rawBody + " ", webhookSig)).toBe(false);
  });

  it("fulfills a PENDING order once and treats duplicate webhook/verify as idempotent", async () => {
    mockTx.$queryRaw.mockResolvedValueOnce([
      {
        id: "00000000-0000-0000-0000-000000000001",
        academy_id: "acad-1",
        user_id: "user-1",
        course_id: "course-1",
        batch_id: "batch-1",
        course_title_snapshot: "2D Character Animation",
        total_amount_minor: 299900,
        currency: "INR",
        status: OrderStatus.PENDING,
        receipt_number: "VEY-2026-01001",
        provider_order_id: "order_rzp_1",
      },
    ]);
    mockTx.order.updateMany.mockResolvedValueOnce({ count: 1 });
    mockTx.enrollment.upsert.mockResolvedValueOnce({ id: "enr-1" });
    mockTx.user.findUnique.mockResolvedValueOnce({
      email: "student@example.com",
      name: "Student",
    });

    const first = await fulfillPaidOrder({
      orderId: "00000000-0000-0000-0000-000000000001",
      provider: "razorpay",
      providerPaymentId: "pay_1",
      providerEventId: "evt_1",
      eventType: "payment.captured",
      paidAmountMinor: 299900,
      paidCurrency: "INR",
      rawPayload: {},
    });
    expect(first).toEqual({ alreadyFulfilled: false, enrollmentId: "enr-1" });
    expect(mockTx.outboxJob.create).toHaveBeenCalledTimes(1);

    // Replay on already PAID order -> idempotent without duplicating outbox email
    mockTx.$queryRaw.mockResolvedValueOnce([
      {
        id: "00000000-0000-0000-0000-000000000001",
        academy_id: "acad-1",
        user_id: "user-1",
        course_id: "course-1",
        batch_id: "batch-1",
        course_title_snapshot: "2D Character Animation",
        total_amount_minor: 299900,
        currency: "INR",
        status: OrderStatus.PAID,
        receipt_number: "VEY-2026-01001",
        provider_order_id: "order_rzp_1",
      },
    ]);
    mockTx.enrollment.findUnique.mockResolvedValueOnce({ id: "enr-1", status: "ACTIVE" });

    const replay = await fulfillPaidOrder({
      orderId: "00000000-0000-0000-0000-000000000001",
      provider: "razorpay",
      providerPaymentId: "pay_1",
      providerEventId: "evt_1",
      eventType: "payment.captured",
      paidAmountMinor: 299900,
      paidCurrency: "INR",
      rawPayload: {},
    });
    expect(replay).toEqual({ alreadyFulfilled: true, enrollmentId: "enr-1" });
    expect(mockTx.outboxJob.create).toHaveBeenCalledTimes(1);
  });

  it("rejects fulfillment on amount mismatch and marks order FAILED", async () => {
    mockTx.$queryRaw.mockResolvedValueOnce([
      {
        id: "00000000-0000-0000-0000-000000000002",
        user_id: "user-1",
        course_id: "course-1",
        course_title_snapshot: "2D Character Animation",
        total_amount_minor: 299900,
        currency: "INR",
        status: OrderStatus.PENDING,
        receipt_number: "VEY-2026-01002",
        provider_order_id: "order_rzp_2",
      },
    ]);

    await expect(
      fulfillPaidOrder({
        orderId: "00000000-0000-0000-0000-000000000002",
        provider: "razorpay",
        providerPaymentId: "pay_2",
        eventType: "payment.captured",
        paidAmountMinor: 100, // tampered amount
        paidCurrency: "INR",
        rawPayload: {},
      }),
    ).rejects.toBeInstanceOf(ValidationError);

    expect(mockTx.enrollment.upsert).not.toHaveBeenCalled();
    expect(mockTx.order.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: OrderStatus.FAILED }),
      }),
    );
  });

  it("rejects oversized or invalidly signed webhooks", async () => {
    const provider = new RazorpayPaymentProvider({
      keyId: "rzp_test",
      keySecret: "sec",
      webhookSecret: "wh_sec",
    });

    await expect(
      handleRazorpayWebhook({
        rawBody: "x".repeat(MAX_WEBHOOK_BYTES + 1),
        signatureHeader: "bad",
        provider,
      }),
    ).rejects.toBeInstanceOf(ValidationError);

    await expect(
      handleRazorpayWebhook({
        rawBody: '{"event":"payment.captured"}',
        signatureHeader: "bad_sig",
        provider,
      }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });
});
