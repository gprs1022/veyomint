import { OrderStatus, StoreOrderStatus } from "@prisma/client";
import { prisma } from "@/lib/db";

function csvEscape(value: string | number | null | undefined): string {
  const raw = value == null ? "" : String(value);
  if (raw.includes(",") || raw.includes('"') || raw.includes("\n")) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

export async function buildPaymentReconciliationCsv(month: string): Promise<string> {
  const match = /^(\d{4})-(\d{2})$/.exec(month.trim());
  if (!match) {
    throw new Error("Month must be YYYY-MM");
  }
  const year = Number(match[1]);
  const mon = Number(match[2]);
  const start = new Date(Date.UTC(year, mon - 1, 1, 0, 0, 0));
  const end = new Date(Date.UTC(year, mon, 1, 0, 0, 0));

  const academyOrders = await prisma.order.findMany({
    where: {
      paidAt: { gte: start, lt: end },
      status: { in: [OrderStatus.PAID, OrderStatus.REFUNDED] },
    },
    select: {
      receiptNumber: true,
      totalAmountMinor: true,
      currency: true,
      status: true,
      providerOrderId: true,
      providerPaymentId: true,
      paidAt: true,
      refundedAt: true,
      courseTitleSnapshot: true,
    },
    orderBy: { paidAt: "asc" },
    take: 5000,
  });

  const storeOrders = await prisma.storeOrder.findMany({
    where: {
      paidAt: { gte: start, lt: end },
      status: { in: [StoreOrderStatus.PAID, StoreOrderStatus.REFUNDED] },
    },
    select: {
      orderNumber: true,
      totalAmountMinor: true,
      currency: true,
      status: true,
      providerOrderId: true,
      providerPaymentId: true,
      paidAt: true,
      refundedAt: true,
      buyerEmail: true,
    },
    orderBy: { paidAt: "asc" },
    take: 5000,
  });

  const rows = [
    [
      "scope",
      "reference",
      "title_or_buyer",
      "amount_minor",
      "currency",
      "status",
      "provider_order_id",
      "provider_payment_id",
      "paid_at",
      "refunded_at",
    ].join(","),
  ];

  for (const order of academyOrders) {
    rows.push(
      [
        "academy",
        order.receiptNumber,
        order.courseTitleSnapshot,
        order.totalAmountMinor,
        order.currency.trim(),
        order.status,
        order.providerOrderId ?? "",
        order.providerPaymentId ?? "",
        order.paidAt?.toISOString() ?? "",
        order.refundedAt?.toISOString() ?? "",
      ]
        .map(csvEscape)
        .join(","),
    );
  }

  for (const order of storeOrders) {
    rows.push(
      [
        "store",
        order.orderNumber,
        order.buyerEmail,
        order.totalAmountMinor,
        order.currency.trim(),
        order.status,
        order.providerOrderId ?? "",
        order.providerPaymentId ?? "",
        order.paidAt?.toISOString() ?? "",
        order.refundedAt?.toISOString() ?? "",
      ]
        .map(csvEscape)
        .join(","),
    );
  }

  return rows.join("\n");
}