import { randomBytes, randomUUID } from "node:crypto";
import { type Prisma, PublishStatus, StoreDiscountType, StoreOrderStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "@/lib/http";
import { logger } from "@/lib/logger";
import { RazorpayPaymentProvider } from "@/modules/billing/payment-provider";
import type { z } from "zod";
import type { storeCheckoutSchema, storeVerifyPaymentSchema } from "@/modules/store/store.schema";

const LICENSE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Excludes 0, O, 1, I

interface LockedStoreOrderRow {
  id: string;
  user_id: string | null;
  total_amount_minor: number;
  currency: string;
  status: StoreOrderStatus;
  provider_order_id: string | null;
  coupon_id: string | null;
  buyer_first_name: string;
  buyer_last_name: string;
  buyer_email: string;
  order_number: string;
}

function buildStoreCheckoutResponse(order: {
  id: string;
  orderNumber: string;
  providerOrderId: string | null;
  totalAmountMinor: number;
  currency: string;
}) {
  if (!order.providerOrderId) {
    throw new ValidationError("Payment gateway order is not ready yet. Please try again.");
  }
  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    providerOrderId: order.providerOrderId,
    publicKeyId: process.env.RAZORPAY_KEY_ID ?? "",
    amountMinor: order.totalAmountMinor,
    currency: order.currency.trim(),
  };
}

async function attachRazorpayOrderToStoreDraft(params: {
  orderId: string;
  orderNumber: string;
  totalAmountMinor: number;
  currency: string;
  buyerEmail: string;
  provider: RazorpayPaymentProvider;
}) {
  try {
    const gatewayOrder = await params.provider.createOrder({
      amountMinor: params.totalAmountMinor,
      currency: params.currency,
      receipt: params.orderNumber,
      notes: {
        scope: "store",
        orderNumber: params.orderNumber,
        buyerEmail: params.buyerEmail,
      },
    });
    await prisma.storeOrder.update({
      where: { id: params.orderId },
      data: { providerOrderId: gatewayOrder.providerOrderId },
    });
    return {
      publicKeyId: gatewayOrder.publicKeyId,
      providerOrderId: gatewayOrder.providerOrderId,
    };
  } catch (err) {
    await prisma.storeOrder.update({
      where: { id: params.orderId },
      data: {
        status: StoreOrderStatus.FAILED,
        failureReason: "Payment gateway order creation failed",
      },
    });
    logger.error(
      { err, orderId: params.orderId, orderNumber: params.orderNumber },
      "Store Razorpay order create failed after DB reserve",
    );
    throw err;
  }
}

export function generateLicenseCode(): string {
  const bytes = randomBytes(16);
  let raw = "";
  for (let i = 0; i < 16; i += 1) {
    raw += LICENSE_ALPHABET[bytes[i]! % LICENSE_ALPHABET.length];
  }
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}-${raw.slice(12, 16)}`;
}

export function maskBuyerName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Verified Buyer";
  return parts
    .map((p) => (p.length <= 1 ? p : `${p[0]}${"*".repeat(Math.min(5, p.length - 1))}`))
    .join(" ");
}

export async function validateStoreCoupon(input: {
  code: string;
  subtotalMinor: number;
  existingCouponCode?: string | null;
}) {
  if (input.existingCouponCode && input.existingCouponCode.trim().toUpperCase() !== input.code) {
    throw new ValidationError(
      `Coupon "${input.existingCouponCode.toUpperCase()}" is already applied. Only one coupon can be used per order.`,
    );
  }

  const coupon = await prisma.storeCoupon.findFirst({
    where: { code: input.code, isActive: true },
  });
  if (!coupon) {
    throw new ValidationError("Coupon code is invalid or inactive.");
  }
  if (coupon.expiresAt && coupon.expiresAt <= new Date()) {
    throw new ValidationError("This coupon code has expired.");
  }
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    throw new ValidationError("This coupon code has reached its usage limit.");
  }
  if (input.subtotalMinor < coupon.minOrderMinor) {
    throw new ValidationError(
      `Minimum order of ₹${(coupon.minOrderMinor / 100).toFixed(0)} required for coupon ${coupon.code}.`,
    );
  }

  const discountMinor =
    coupon.discountType === StoreDiscountType.PERCENT
      ? Math.min(input.subtotalMinor, Math.round((input.subtotalMinor * coupon.discountValue) / 100))
      : Math.min(input.subtotalMinor, coupon.discountValue);

  return {
    couponId: coupon.id,
    code: coupon.code,
    discountMinor,
    totalAfterDiscountMinor: Math.max(0, input.subtotalMinor - discountMinor),
  };
}

export async function createStoreCheckoutOrder(
  input: z.infer<typeof storeCheckoutSchema>,
  userId?: string | null,
) {
  const existing = await prisma.storeOrder.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
    select: {
      id: true,
      orderNumber: true,
      userId: true,
      buyerEmail: true,
      totalAmountMinor: true,
      currency: true,
      status: true,
      providerOrderId: true,
    },
  });
  const provider = new RazorpayPaymentProvider();

  if (existing) {
    const sessionUserId = userId ?? null;
    if (existing.userId !== sessionUserId) {
      throw new ConflictError("Invalid checkout session for this account.");
    }
    if (existing.status === StoreOrderStatus.PENDING) {
      if (existing.providerOrderId) {
        return buildStoreCheckoutResponse(existing);
      }
      const gateway = await attachRazorpayOrderToStoreDraft({
        orderId: existing.id,
        orderNumber: existing.orderNumber,
        totalAmountMinor: existing.totalAmountMinor,
        currency: existing.currency.trim(),
        buyerEmail: existing.buyerEmail,
        provider,
      });
      return {
        orderId: existing.id,
        orderNumber: existing.orderNumber,
        providerOrderId: gateway.providerOrderId,
        publicKeyId: gateway.publicKeyId,
        amountMinor: existing.totalAmountMinor,
        currency: existing.currency.trim(),
      };
    }
    throw new ConflictError("This checkout session can no longer be resumed. Refresh and try again.");
  }

  const assets = await prisma.storeAsset.findMany({
    where: {
      id: { in: input.assetIds },
      status: PublishStatus.PUBLISHED,
    },
  });
  if (assets.length !== input.assetIds.length) {
    throw new ValidationError("One or more selected assets are no longer available.");
  }

  const subtotalMinor = assets.reduce((sum, a) => sum + a.priceMinor, 0);
  let discountMinor = 0;
  let couponId: string | null = null;
  let couponCode: string | null = null;

  if (input.couponCode && input.couponCode.trim().length > 0) {
    const validated = await validateStoreCoupon({
      code: input.couponCode.trim().toUpperCase(),
      subtotalMinor,
    });
    discountMinor = validated.discountMinor;
    couponId = validated.couponId;
    couponCode = validated.code;
  }

  const netMinor = subtotalMinor - discountMinor;
  if (netMinor < 100) {
    throw new ValidationError(
      netMinor <= 0
        ? "This order total would be free. Remove the coupon or contact support."
        : "This coupon would bring the total below ₹1. Remove it or choose a smaller discount.",
    );
  }
  const totalAmountMinor = netMinor;
  const orderNumber = `VST-${new Date().getFullYear()}-${randomUUID().slice(0, 8).toUpperCase()}`;

  const order = await prisma.storeOrder.create({
    data: {
      orderNumber,
      idempotencyKey: input.idempotencyKey,
      userId: userId ?? null,
      buyerFirstName: input.buyerFirstName,
      buyerLastName: input.buyerLastName,
      buyerEmail: input.buyerEmail,
      buyerPhone: input.buyerPhone,
      buyerState: input.buyerState,
      orderNotes: input.orderNotes || null,
      couponId,
      couponCode,
      subtotalMinor,
      discountMinor,
      totalAmountMinor,
      currency: "INR",
      providerOrderId: null,
      status: StoreOrderStatus.PENDING,
      items: {
        create: assets.map((asset) => ({
          assetId: asset.id,
          titleSnapshot: asset.title,
          skuSnapshot: asset.sku,
          unitPriceMinor: asset.priceMinor,
          currency: asset.currency,
        })),
      },
    },
  });

  const gateway = await attachRazorpayOrderToStoreDraft({
    orderId: order.id,
    orderNumber: order.orderNumber,
    totalAmountMinor: order.totalAmountMinor,
    currency: order.currency.trim(),
    buyerEmail: order.buyerEmail,
    provider,
  });

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    providerOrderId: gateway.providerOrderId,
    publicKeyId: gateway.publicKeyId,
    amountMinor: order.totalAmountMinor,
    currency: order.currency.trim(),
  };
}

export async function fulfillStoreOrderTransaction(params: {
  orderId: string;
  providerOrderId: string;
  providerPaymentId: string;
  paidAmountMinor: number;
  paidCurrency: string;
  providerEventId?: string;
  eventType?: string;
  rawPayload?: Prisma.InputJsonValue;
}) {
  return prisma.$transaction(async (tx) => {
    const lockedRows = await tx.$queryRaw<LockedStoreOrderRow[]>`
      SELECT id, user_id, total_amount_minor, currency, status, provider_order_id, coupon_id,
             buyer_first_name, buyer_last_name, buyer_email, order_number
      FROM store_orders
      WHERE id = ${params.orderId}::uuid
      FOR UPDATE
    `;
    const locked = lockedRows[0];
    if (!locked) {
      throw new NotFoundError("Store order not found.");
    }

    if (locked.provider_order_id && locked.provider_order_id !== params.providerOrderId) {
      throw new ValidationError("Payment order does not match this checkout.");
    }

    const order = await tx.storeOrder.findUnique({
      where: { id: locked.id },
      include: {
        items: { include: { asset: true } },
        licenses: true,
      },
    });
    if (!order) {
      throw new NotFoundError("Store order not found.");
    }

    if (params.providerEventId) {
      await tx.storePaymentEvent.upsert({
        where: { providerEventId: params.providerEventId },
        update: {},
        create: {
          storeOrderId: order.id,
          provider: "razorpay",
          providerEventId: params.providerEventId,
          eventType: params.eventType ?? "payment.captured",
          payload: params.rawPayload ?? {},
        },
      });
    }

    if (order.status === StoreOrderStatus.PAID && order.licenses.length > 0) {
      return { order, licenses: order.licenses };
    }

    if (order.status !== StoreOrderStatus.PENDING && order.status !== StoreOrderStatus.FAILED) {
      throw new ConflictError(`Store order cannot be fulfilled from status ${order.status}.`);
    }

    const expectedCurrency = locked.currency.trim().toUpperCase();
    const receivedCurrency = params.paidCurrency.trim().toUpperCase();
    if (
      params.paidAmountMinor !== locked.total_amount_minor ||
      receivedCurrency !== expectedCurrency
    ) {
      await tx.storeOrder.update({
        where: { id: order.id },
        data: {
          status: StoreOrderStatus.FAILED,
          failureReason: `Amount/currency mismatch (expected ${locked.total_amount_minor} ${expectedCurrency}, got ${params.paidAmountMinor} ${receivedCurrency})`,
        },
      });
      throw new ValidationError("Payment amount or currency did not match order.");
    }

    const now = new Date();
    const updatedCount = await tx.storeOrder.updateMany({
      where: {
        id: order.id,
        status: { in: [StoreOrderStatus.PENDING, StoreOrderStatus.FAILED] },
      },
      data: {
        status: StoreOrderStatus.PAID,
        providerOrderId: params.providerOrderId,
        providerPaymentId: params.providerPaymentId,
        paidAt: now,
        failureReason: null,
      },
    });

    if (updatedCount.count !== 1) {
      const fulfilled = await tx.storeOrder.findUnique({
        where: { id: order.id },
        include: { licenses: true },
      });
      if (fulfilled) {
        return { order: fulfilled, licenses: fulfilled.licenses };
      }
      throw new NotFoundError("Store order not found.");
    }

    if (order.couponId) {
      await tx.storeCoupon.update({
        where: { id: order.couponId },
        data: { usedCount: { increment: 1 } },
      });
    }

    const buyerName = `${order.buyerFirstName} ${order.buyerLastName}`.trim();
    const createdLicenses = [];
    for (const item of order.items) {
      const license = await tx.assetLicense.create({
        data: {
          licenseCode: generateLicenseCode(),
          assetId: item.assetId,
          orderId: order.id,
          buyerName,
          buyerEmail: order.buyerEmail,
          maxDownloads: item.asset.maxDownloads,
        },
      });
      createdLicenses.push(license);
    }

    const updated = await tx.storeOrder.findUniqueOrThrow({
      where: { id: order.id },
    });

    await tx.outboxJob.create({
      data: {
        jobType: "SEND_INQUIRY_ALERT",
        payload: {
          inquiryId: updated.orderNumber,
          name: buyerName,
          email: updated.buyerEmail,
          inquiryType: "store_purchase",
          metadata: {
            scope: "store",
            licenseCodes: createdLicenses.map((l) => l.licenseCode),
          },
        },
      },
    });

    return { order: updated, licenses: createdLicenses };
  });
}

export async function verifyAndFulfillStorePayment(
  input: z.infer<typeof storeVerifyPaymentSchema>,
  sessionUserId: string,
) {
  const pending = await prisma.storeOrder.findUnique({
    where: { id: input.orderId },
    select: {
      userId: true,
      providerOrderId: true,
      status: true,
      totalAmountMinor: true,
      currency: true,
    },
  });
  if (!pending) {
    throw new NotFoundError("Store order not found.");
  }
  if (pending.userId && pending.userId !== sessionUserId) {
    throw new ForbiddenError("This order belongs to another signed-in account.");
  }
  if (
    pending.providerOrderId &&
    pending.providerOrderId !== input.providerOrderId
  ) {
    throw new ValidationError("Payment order ID does not match this checkout.");
  }

  const provider = new RazorpayPaymentProvider();
  const valid = provider.verifyCheckoutSignature({
    providerOrderId: input.providerOrderId,
    providerPaymentId: input.providerPaymentId,
    signature: input.signature,
  });
  if (!valid) {
    throw new ValidationError("Payment signature verification failed.");
  }

  return fulfillStoreOrderTransaction({
    orderId: input.orderId,
    providerOrderId: input.providerOrderId,
    providerPaymentId: input.providerPaymentId,
    paidAmountMinor: pending.totalAmountMinor,
    paidCurrency: pending.currency,
  });
}

export async function processStoreOrderRefund(params: {
  providerOrderId: string;
  providerEventId: string;
  rawPayload: import("@prisma/client").Prisma.InputJsonValue;
}) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.storeOrder.findUnique({
      where: { providerOrderId: params.providerOrderId },
      select: { id: true },
    });
    if (!order) {
      return { processed: false };
    }

    await tx.storePaymentEvent.upsert({
      where: { providerEventId: params.providerEventId },
      update: {},
      create: {
        storeOrderId: order.id,
        provider: "razorpay",
        providerEventId: params.providerEventId,
        eventType: "refund.processed",
        payload: params.rawPayload,
      },
    });

    const now = new Date();
    const refunded = await tx.storeOrder.updateMany({
      where: { id: order.id, status: { not: StoreOrderStatus.REFUNDED } },
      data: { status: StoreOrderStatus.REFUNDED, refundedAt: now },
    });
    if (refunded.count === 0) {
      return { processed: true };
    }
    await tx.assetLicense.updateMany({
      where: { orderId: order.id, isRevoked: false },
      data: { isRevoked: true },
    });

    return { processed: true };
  });
}

export async function verifyPublicLicenseCode(rawCode: string) {
  const normalized = rawCode.trim().toUpperCase();
  const license = await prisma.assetLicense.findUnique({
    where: { licenseCode: normalized },
    include: {
      asset: { select: { title: true, sku: true, formatLabel: true } },
      order: { select: { orderNumber: true, paidAt: true, status: true } },
    },
  });
  if (!license) return null;

  return {
    valid: !license.isRevoked && license.order.status === StoreOrderStatus.PAID,
    licenseCode: license.licenseCode,
    licenseeMasked: maskBuyerName(license.buyerName),
    productTitle: license.asset.title,
    productSku: license.asset.sku,
    formatLabel: license.asset.formatLabel,
    orderNumber: license.order.orderNumber,
    purchasedAt: (license.order.paidAt ?? license.issuedAt).toISOString(),
    status: license.isRevoked ? "REVOKED" : "ACTIVE",
  };
}
