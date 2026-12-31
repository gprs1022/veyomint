import { OrderStatus, Prisma, StoreOrderStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { UnauthorizedError, ValidationError } from "@/lib/http";
import { logger } from "@/lib/logger";
import {
  fulfillPaidOrder,
  processOrderRefund,
} from "@/modules/billing/billing.service";
import { fulfillStoreOrderTransaction } from "@/modules/store/store.service";
import {
  type PaymentProvider,
  RazorpayPaymentProvider,
} from "@/modules/billing/payment-provider";

export const MAX_WEBHOOK_BYTES = 256 * 1024; // 256 KB

async function resolveRefundProviderOrderId(params: {
  paymentOrderId?: string;
  refundPaymentId?: string;
}): Promise<string | null> {
  if (params.paymentOrderId) {
    return params.paymentOrderId;
  }
  const refundPaymentId = params.refundPaymentId;
  if (!refundPaymentId) {
    return null;
  }

  const academy = await prisma.order.findFirst({
    where: { providerPaymentId: refundPaymentId },
    select: { providerOrderId: true },
  });
  if (academy?.providerOrderId) {
    return academy.providerOrderId;
  }

  const store = await prisma.storeOrder.findFirst({
    where: { providerPaymentId: refundPaymentId },
    select: { providerOrderId: true },
  });
  return store?.providerOrderId ?? null;
}

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        currency?: string;
        status?: string;
        error_description?: string;
      };
    };
    refund?: {
      entity?: {
        id?: string;
        payment_id?: string;
      };
    };
  };
}

/**
 * Verifies Razorpay raw-body HMAC signature and processes payment/refund events idempotently.
 * Returns 200 for valid-signature unhandled event types so the gateway stops retrying.
 */
export async function handleRazorpayWebhook(params: {
  rawBody: string;
  signatureHeader: string;
  eventIdHeader?: string;
  provider?: PaymentProvider;
}) {
  if (Buffer.byteLength(params.rawBody, "utf8") > MAX_WEBHOOK_BYTES) {
    throw new ValidationError("Webhook payload exceeds maximum allowed size.");
  }

  const provider = params.provider ?? new RazorpayPaymentProvider();
  if (!provider.verifyWebhookSignature(params.rawBody, params.signatureHeader)) {
    logger.warn(
      { eventIdHeader: params.eventIdHeader ?? null },
      "payment_webhook_signature_invalid",
    );
    throw new UnauthorizedError("Invalid webhook signature.");
  }

  let parsed: RazorpayWebhookPayload;
  try {
    parsed = JSON.parse(params.rawBody) as RazorpayWebhookPayload;
  } catch {
    throw new ValidationError("Invalid JSON webhook body.");
  }

  const eventType = parsed.event ?? "unknown";
  const paymentEntity = parsed.payload?.payment?.entity;
  const providerEventId =
    params.eventIdHeader ||
    `${eventType}:${paymentEntity?.id ?? parsed.payload?.refund?.entity?.id ?? "none"}`;

  if (eventType === "payment.captured" && paymentEntity?.order_id && paymentEntity.id) {
    if (paymentEntity.status && paymentEntity.status !== "captured") {
      return { handled: false, reason: "Payment not in captured state" };
    }

    const order = await prisma.order.findUnique({
      where: { providerOrderId: paymentEntity.order_id },
      select: { id: true },
    });

    if (!order) {
      const storeOrder = await prisma.storeOrder.findUnique({
        where: { providerOrderId: paymentEntity.order_id },
        select: { id: true },
      });
      if (storeOrder) {
        await fulfillStoreOrderTransaction({
          orderId: storeOrder.id,
          providerOrderId: paymentEntity.order_id,
          providerPaymentId: paymentEntity.id,
          paidAmountMinor: paymentEntity.amount ?? -1,
          paidCurrency: paymentEntity.currency ?? "",
          providerEventId,
          eventType,
          rawPayload: parsed as Prisma.InputJsonValue,
        });
        return { handled: true, scope: "store", eventType };
      }
      logger.warn({ providerOrderId: paymentEntity.order_id }, "Webhook for unknown order");
      return { handled: false, reason: "Order not found" };
    }

    await fulfillPaidOrder({
      orderId: order.id,
      provider: "razorpay",
      providerPaymentId: paymentEntity.id,
      providerEventId,
      eventType,
      paidAmountMinor: paymentEntity.amount ?? -1,
      paidCurrency: paymentEntity.currency ?? "",
      rawPayload: parsed as Prisma.InputJsonValue,
    });

    return { handled: true, eventType };
  }

  if (eventType === "payment.failed" && paymentEntity?.order_id) {
    const order = await prisma.order.findUnique({
      where: { providerOrderId: paymentEntity.order_id },
      select: { id: true },
    });

    if (order) {
      await prisma.$transaction(async (tx) => {
        await tx.order.updateMany({
          where: { id: order.id, status: OrderStatus.PENDING },
          data: {
            status: OrderStatus.FAILED,
            failureReason: paymentEntity.error_description ?? "Payment failed at gateway",
          },
        });
        await tx.paymentEvent.upsert({
          where: { providerEventId },
          update: {},
          create: {
            orderId: order.id,
            provider: "razorpay",
            providerEventId,
            eventType,
            payload: parsed as Prisma.InputJsonValue,
          },
        });
      });
    } else {
      await prisma.storeOrder.updateMany({
        where: {
          providerOrderId: paymentEntity.order_id,
          status: StoreOrderStatus.PENDING,
        },
        data: {
          status: StoreOrderStatus.FAILED,
          failureReason: paymentEntity.error_description ?? "Payment failed at gateway",
        },
      });
    }

    return { handled: true, eventType };
  }

  if (eventType === "refund.created" || eventType === "refund.processed") {
    const refundPaymentId = parsed.payload?.refund?.entity?.payment_id;
    const providerOrderId = await resolveRefundProviderOrderId({
      paymentOrderId: paymentEntity?.order_id,
      refundPaymentId,
    });
    if (!providerOrderId) {
      return { handled: false, reason: "Refund missing order reference" };
    }

    const academyRefund = await processOrderRefund({
      providerOrderId,
      providerEventId,
      rawPayload: parsed as Prisma.InputJsonValue,
    });
    if (!academyRefund.processed) {
      const { processStoreOrderRefund } = await import("@/modules/store/store.service");
      await processStoreOrderRefund({
        providerOrderId,
        providerEventId,
        rawPayload: parsed as Prisma.InputJsonValue,
      });
    }
    return { handled: true, eventType };
  }

  return { handled: false, eventType };
}
