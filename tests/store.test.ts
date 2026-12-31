import { beforeEach, describe, expect, it, vi } from "vitest";
import { StoreOrderStatus } from "@prisma/client";
import { ValidationError } from "@/lib/http";

const mockTx = {
  $queryRaw: vi.fn(),
  storeOrder: {
    findUnique: vi.fn(),
    findUniqueOrThrow: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
  },
  storeCoupon: { update: vi.fn() },
  assetLicense: { create: vi.fn(), updateMany: vi.fn() },
  outboxJob: { create: vi.fn() },
  storePaymentEvent: { upsert: vi.fn() },
};

vi.mock("@/lib/db", () => ({
  prisma: {
    $transaction: (fn: (tx: typeof mockTx) => unknown) => fn(mockTx),
    storeOrder: { updateMany: vi.fn() },
  },
}));

import {
  fulfillStoreOrderTransaction,
  generateLicenseCode,
  maskBuyerName,
  processStoreOrderRefund,
} from "@/modules/store/store.service";
import {
  licenseVerifySchema,
  storeCheckoutSchema,
  validateCouponSchema,
} from "@/modules/store/store.schema";

describe("store module utilities and schemas", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fulfills a PENDING store order once and blocks amount tampering", async () => {
    const orderId = "00000000-0000-0000-0000-000000000101";
    mockTx.$queryRaw.mockResolvedValueOnce([
      {
        id: orderId,
        user_id: "user-1",
        total_amount_minor: 100,
        currency: "INR",
        status: StoreOrderStatus.PENDING,
        provider_order_id: "order_store_1",
        coupon_id: null,
        buyer_first_name: "QA",
        buyer_last_name: "Buyer",
        buyer_email: "qa@example.com",
        order_number: "VST-2026-TEST1",
      },
    ]);
    mockTx.storeOrder.findUnique.mockResolvedValueOnce({
      id: orderId,
      status: StoreOrderStatus.PENDING,
      couponId: null,
      buyerFirstName: "QA",
      buyerLastName: "Buyer",
      buyerEmail: "qa@example.com",
      items: [
        {
          assetId: "asset-1",
          asset: { maxDownloads: 5 },
        },
      ],
      licenses: [],
    });
    mockTx.storeOrder.updateMany.mockResolvedValueOnce({ count: 1 });
    mockTx.assetLicense.create.mockResolvedValueOnce({
      id: "lic-1",
      licenseCode: "ABCD-EFGH-IJKL-MNOP",
      maxDownloads: 5,
    });
    mockTx.storeOrder.findUniqueOrThrow.mockResolvedValueOnce({
      id: orderId,
      orderNumber: "VST-2026-TEST1",
      buyerEmail: "qa@example.com",
    });

    const result = await fulfillStoreOrderTransaction({
      orderId,
      providerOrderId: "order_store_1",
      providerPaymentId: "pay_store_1",
      paidAmountMinor: 100,
      paidCurrency: "INR",
    });
    expect(result.licenses).toHaveLength(1);
    expect(mockTx.outboxJob.create).toHaveBeenCalledTimes(1);

    mockTx.$queryRaw.mockResolvedValueOnce([
      {
        id: orderId,
        user_id: "user-1",
        total_amount_minor: 100,
        currency: "INR",
        status: StoreOrderStatus.PENDING,
        provider_order_id: "order_store_1",
        coupon_id: null,
        buyer_first_name: "QA",
        buyer_last_name: "Buyer",
        buyer_email: "qa@example.com",
        order_number: "VST-2026-TEST1",
      },
    ]);
    mockTx.storeOrder.findUnique.mockResolvedValueOnce({
      id: orderId,
      status: StoreOrderStatus.PENDING,
      couponId: null,
      buyerFirstName: "QA",
      buyerLastName: "Buyer",
      buyerEmail: "qa@example.com",
      items: [
        {
          assetId: "asset-1",
          asset: { maxDownloads: 5 },
        },
      ],
      licenses: [],
    });
    await expect(
      fulfillStoreOrderTransaction({
        orderId,
        providerOrderId: "order_store_1",
        providerPaymentId: "pay_store_2",
        paidAmountMinor: 1,
        paidCurrency: "INR",
      }),
    ).rejects.toBeInstanceOf(ValidationError);
    expect(mockTx.storeOrder.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: StoreOrderStatus.FAILED }),
      }),
    );
  });

  it("treats duplicate store refunds as idempotent", async () => {
    mockTx.storeOrder.findUnique.mockResolvedValueOnce({
      id: "00000000-0000-0000-0000-000000000102",
    });
    mockTx.storeOrder.updateMany
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValueOnce({ count: 0 });

    const first = await processStoreOrderRefund({
      providerOrderId: "order_ref_1",
      providerEventId: "evt_ref_1",
      rawPayload: {},
    });
    expect(first.processed).toBe(true);

    mockTx.storeOrder.findUnique.mockResolvedValueOnce({
      id: "00000000-0000-0000-0000-000000000102",
    });
    const replay = await processStoreOrderRefund({
      providerOrderId: "order_ref_1",
      providerEventId: "evt_ref_2",
      rawPayload: {},
    });
    expect(replay.processed).toBe(true);
  });

  it("generates a 16-char unambiguous license code in XXXX-XXXX-XXXX-XXXX format", () => {
    const code = generateLicenseCode();
    expect(code).toMatch(/^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
    expect(code).not.toMatch(/[0O1I]/);
  });

  it("masks buyer names cleanly for public license verification", () => {
    expect(maskBuyerName("Pradeep Singh")).toBe("P***** S****");
    expect(maskBuyerName("A K")).toBe("A K");
    expect(maskBuyerName("   ")).toBe("Verified Buyer");
  });

  it("normalizes coupon and license inputs to uppercase", () => {
    expect(
      validateCouponSchema.parse({ code: "  launch20 ", subtotalMinor: 50000 }).code,
    ).toBe("LAUNCH20");
    expect(
      licenseVerifySchema.parse({ code: " abcd-efgh-jklm-npqr " }).code,
    ).toBe("ABCD-EFGH-JKLM-NPQR");
  });

  it("requires explicit terms acceptance on store checkout", () => {
    const res = storeCheckoutSchema.safeParse({
      assetIds: ["11111111-1111-4111-8111-111111111111"],
      idempotencyKey: "vst_test_key_12345",
      buyerFirstName: "Rahul",
      buyerEmail: "rahul@example.com",
      buyerPhone: "9876543210",
      acceptTerms: false,
    });
    expect(res.success).toBe(false);
  });
});
