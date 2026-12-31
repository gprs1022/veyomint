import { OrderStatus, Prisma, StoreOrderStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { logger } from "@/lib/logger";
import { fulfillPaidOrder } from "@/modules/billing/billing.service";
import {
  type PaymentProvider,
  RazorpayPaymentProvider,
} from "@/modules/billing/payment-provider";
import { fulfillStoreOrderTransaction } from "@/modules/store/store.service";

const STALE_PENDING_MINUTES = 15;
const BATCH_LIMIT = 50;

export interface ReconcilePaymentsSummary {
  scannedAcademy: number;
  scannedStore: number;
  fulfilledAcademy: number;
  fulfilledStore: number;
  expiredAcademy: number;
  expiredStore: number;
  alertsQueued: number;
}

async function queuePaymentOpsAlert(payload: {
  subject: string;
  details: Record<string, unknown>;
}) {
  await prisma.outboxJob.create({
    data: {
      jobType: "SEND_INQUIRY_ALERT",
      payload: {
        inquiryId: `payment-ops-${Date.now()}`,
        name: "Veyomint Payments",
        email: process.env.ADMIN_ALERT_EMAIL ?? "ops@veyomint.com",
        inquiryType: "payment_reconciliation",
        metadata: payload as Prisma.InputJsonValue,
      },
    },
  });
}

async function reconcileAcademyOrder(
  order: {
    id: string;
    providerOrderId: string;
    totalAmountMinor: number;
    currency: string;
    expiresAt: Date;
  },
  provider: PaymentProvider,
  summary: ReconcilePaymentsSummary,
) {
  const captured = await provider.fetchCapturedPaymentsForOrder(order.providerOrderId);
  const payment = captured.find(
    (p) =>
      p.amountMinor === order.totalAmountMinor &&
      p.currency === order.currency.trim().toUpperCase(),
  );
  if (payment) {
    await fulfillPaidOrder({
      orderId: order.id,
      provider: "razorpay",
      providerPaymentId: payment.providerPaymentId,
      providerEventId: `reconcile:academy:${order.id}:${payment.providerPaymentId}`,
      eventType: "reconcile.payment.captured",
      paidAmountMinor: payment.amountMinor,
      paidCurrency: payment.currency,
      rawPayload: { source: "reconcile-payments" },
    });
    summary.fulfilledAcademy += 1;
    summary.alertsQueued += 1;
    await queuePaymentOpsAlert({
      subject: "Academy order auto-fulfilled via reconciliation",
      details: { orderId: order.id, providerOrderId: order.providerOrderId },
    });
    return;
  }

  if (order.expiresAt <= new Date()) {
    await prisma.order.updateMany({
      where: { id: order.id, status: OrderStatus.PENDING },
      data: {
        status: OrderStatus.FAILED,
        failureReason: "Checkout session expired before payment confirmation",
      },
    });
    summary.expiredAcademy += 1;
  }
}

async function reconcileStoreOrder(
  order: {
    id: string;
    providerOrderId: string;
    totalAmountMinor: number;
    currency: string;
    createdAt: Date;
  },
  provider: PaymentProvider,
  summary: ReconcilePaymentsSummary,
) {
  const captured = await provider.fetchCapturedPaymentsForOrder(order.providerOrderId);
  const payment = captured.find(
    (p) =>
      p.amountMinor === order.totalAmountMinor &&
      p.currency === order.currency.trim().toUpperCase(),
  );
  if (payment) {
    await fulfillStoreOrderTransaction({
      orderId: order.id,
      providerOrderId: order.providerOrderId,
      providerPaymentId: payment.providerPaymentId,
      paidAmountMinor: payment.amountMinor,
      paidCurrency: payment.currency,
      providerEventId: `reconcile:store:${order.id}:${payment.providerPaymentId}`,
      eventType: "reconcile.payment.captured",
      rawPayload: { source: "reconcile-payments" },
    });
    summary.fulfilledStore += 1;
    summary.alertsQueued += 1;
    await queuePaymentOpsAlert({
      subject: "Store order auto-fulfilled via reconciliation",
      details: { orderId: order.id, providerOrderId: order.providerOrderId },
    });
    return;
  }

  const staleCutoff = new Date(Date.now() - STALE_PENDING_MINUTES * 60 * 1000);
  if (order.createdAt <= staleCutoff) {
    await prisma.storeOrder.updateMany({
      where: { id: order.id, status: StoreOrderStatus.PENDING },
      data: {
        status: StoreOrderStatus.FAILED,
        failureReason: "Checkout abandoned or payment never captured",
      },
    });
    summary.expiredStore += 1;
  }
}

export async function reconcileStalePendingPayments(
  provider: PaymentProvider = new RazorpayPaymentProvider(),
): Promise<ReconcilePaymentsSummary> {
  const staleBefore = new Date(Date.now() - STALE_PENDING_MINUTES * 60 * 1000);

  const summary: ReconcilePaymentsSummary = {
    scannedAcademy: 0,
    scannedStore: 0,
    fulfilledAcademy: 0,
    fulfilledStore: 0,
    expiredAcademy: 0,
    expiredStore: 0,
    alertsQueued: 0,
  };

  const academyOrders = await prisma.order.findMany({
    where: {
      status: OrderStatus.PENDING,
      providerOrderId: { not: null },
      createdAt: { lte: staleBefore },
    },
    select: {
      id: true,
      providerOrderId: true,
      totalAmountMinor: true,
      currency: true,
      expiresAt: true,
    },
    orderBy: { createdAt: "asc" },
    take: BATCH_LIMIT,
  });

  for (const order of academyOrders) {
    if (!order.providerOrderId) continue;
    summary.scannedAcademy += 1;
    await reconcileAcademyOrder(
      { ...order, providerOrderId: order.providerOrderId },
      provider,
      summary,
    );
  }

  const storeOrders = await prisma.storeOrder.findMany({
    where: {
      status: StoreOrderStatus.PENDING,
      providerOrderId: { not: null },
      createdAt: { lte: staleBefore },
    },
    select: {
      id: true,
      providerOrderId: true,
      totalAmountMinor: true,
      currency: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
    take: BATCH_LIMIT,
  });

  for (const order of storeOrders) {
    if (!order.providerOrderId) continue;
    summary.scannedStore += 1;
    await reconcileStoreOrder(
      { ...order, providerOrderId: order.providerOrderId },
      provider,
      summary,
    );
  }

  logger.info(summary, "Payment reconciliation batch completed");
  return summary;
}

export async function syncSinglePaymentOrder(params: {
  scope: "academy" | "store";
  orderId: string;
  provider?: PaymentProvider;
}) {
  const provider = params.provider ?? new RazorpayPaymentProvider();
  const summary: ReconcilePaymentsSummary = {
    scannedAcademy: 0,
    scannedStore: 0,
    fulfilledAcademy: 0,
    fulfilledStore: 0,
    expiredAcademy: 0,
    expiredStore: 0,
    alertsQueued: 0,
  };

  if (params.scope === "academy") {
    const order = await prisma.order.findUnique({
      where: { id: params.orderId },
      select: {
        id: true,
        providerOrderId: true,
        totalAmountMinor: true,
        currency: true,
        expiresAt: true,
        status: true,
      },
    });
    if (!order?.providerOrderId || order.status !== OrderStatus.PENDING) {
      return { synced: false, reason: "Order is not a pending Razorpay checkout" };
    }
    summary.scannedAcademy = 1;
    await reconcileAcademyOrder(
      { ...order, providerOrderId: order.providerOrderId },
      provider,
      summary,
    );
    return { synced: true, summary };
  }

  const order = await prisma.storeOrder.findUnique({
    where: { id: params.orderId },
    select: {
      id: true,
      providerOrderId: true,
      totalAmountMinor: true,
      currency: true,
      createdAt: true,
      status: true,
    },
  });
  if (!order?.providerOrderId || order.status !== StoreOrderStatus.PENDING) {
    return { synced: false, reason: "Order is not a pending Razorpay checkout" };
  }
  summary.scannedStore = 1;
  await reconcileStoreOrder({ ...order, providerOrderId: order.providerOrderId }, provider, summary);
  return { synced: true, summary };
}