import { EnrollmentStatus, OrderStatus, StoreOrderStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ForbiddenError, NotFoundError, ValidationError } from "@/lib/http";

export async function getPaymentOrderStatusForUser(params: {
  scope: "academy" | "store";
  orderId: string;
  userId: string;
}) {
  if (params.scope === "academy") {
    const order = await prisma.order.findUnique({
      where: { id: params.orderId },
      select: {
        id: true,
        userId: true,
        courseId: true,
        status: true,
        course: { select: { slug: true } },
      },
    });
    if (!order) throw new NotFoundError("Order not found.");
    if (order.userId !== params.userId) {
      throw new ForbiddenError("This order belongs to another account.");
    }

    const enrollment =
      order.status === OrderStatus.PAID
        ? await prisma.enrollment.findUnique({
            where: {
              userId_courseId: {
                userId: params.userId,
                courseId: order.courseId,
              },
            },
            select: { status: true },
          })
        : null;

    return {
      scope: "academy" as const,
      orderId: order.id,
      status: order.status,
      accessGranted: enrollment?.status === EnrollmentStatus.ACTIVE,
      courseSlug: order.course.slug,
    };
  }

  if (params.scope === "store") {
    const order = await prisma.storeOrder.findUnique({
      where: { id: params.orderId },
      select: {
        id: true,
        userId: true,
        status: true,
        orderNumber: true,
        licenses: { select: { id: true }, take: 1 },
      },
    });
    if (!order) throw new NotFoundError("Store order not found.");
    if (order.userId && order.userId !== params.userId) {
      throw new ForbiddenError("This order belongs to another signed-in account.");
    }

    return {
      scope: "store" as const,
      orderId: order.id,
      status: order.status,
      accessGranted: order.status === StoreOrderStatus.PAID && order.licenses.length > 0,
      orderNumber: order.orderNumber,
    };
  }

  throw new ValidationError("Invalid payment scope.");
}