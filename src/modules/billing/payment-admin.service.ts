import { OrderStatus, StoreOrderStatus } from "@prisma/client";
import { prisma } from "@/lib/db";

const STUCK_LIMIT = 100;

export async function getAdminPaymentOpsData() {
  const [academyStuck, storeStuck, recentAcademyPaid, recentStorePaid] = await Promise.all([
    prisma.order.findMany({
      where: {
        status: { in: [OrderStatus.PENDING, OrderStatus.FAILED] },
        providerOrderId: { not: null },
      },
      select: {
        id: true,
        receiptNumber: true,
        status: true,
        totalAmountMinor: true,
        currency: true,
        providerOrderId: true,
        failureReason: true,
        createdAt: true,
        expiresAt: true,
        courseTitleSnapshot: true,
        user: { select: { email: true } },
      },
      orderBy: { createdAt: "desc" },
      take: STUCK_LIMIT,
    }),
    prisma.storeOrder.findMany({
      where: {
        status: { in: [StoreOrderStatus.PENDING, StoreOrderStatus.FAILED] },
        providerOrderId: { not: null },
      },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        totalAmountMinor: true,
        currency: true,
        providerOrderId: true,
        failureReason: true,
        createdAt: true,
        buyerEmail: true,
      },
      orderBy: { createdAt: "desc" },
      take: STUCK_LIMIT,
    }),
    prisma.order.count({
      where: {
        status: OrderStatus.PAID,
        paidAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
    }),
    prisma.storeOrder.count({
      where: {
        status: StoreOrderStatus.PAID,
        paidAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
    }),
  ]);

  return {
    academyStuck,
    storeStuck,
    paidLast7Days: {
      academy: recentAcademyPaid,
      store: recentStorePaid,
    },
  };
}