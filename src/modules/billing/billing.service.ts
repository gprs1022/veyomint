import {
  AcademyStatus,
  EnrollmentSource,
  EnrollmentStatus,
  InvoiceStatus,
  OrderStatus,
  Prisma,
  PublishStatus,
} from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "@/lib/http";
import type {
  CreateCheckoutInput,
  VerifyCheckoutInput,
} from "@/modules/billing/billing.schema";
import {
  getRazorpayKeyMode,
  type PaymentProvider,
  RazorpayPaymentProvider,
} from "@/modules/billing/payment-provider";
import { tryDispatchOutboxJobNow } from "@/modules/cms/outbox.service";

const ORDER_EXPIRY_MINUTES = 30;

interface LockedOrderRow {
  id: string;
  academy_id: string;
  user_id: string;
  course_id: string;
  batch_id: string | null;
  course_title_snapshot: string;
  total_amount_minor: number;
  currency: string;
  status: OrderStatus;
  receipt_number: string;
  provider_order_id: string | null;
}

/**
 * Initiates a server-authoritative checkout order using PostgreSQL course pricing.
 * Reuses an unexpired PENDING order when called with the same idempotencyKey.
 */
export async function initiateCourseCheckout(
  userId: string,
  input: CreateCheckoutInput,
  provider: PaymentProvider = new RazorpayPaymentProvider(),
) {
  const course = await prisma.course.findFirst({
    where: {
      slug: input.courseSlug,
      status: PublishStatus.PUBLISHED,
      academy: { status: AcademyStatus.ACTIVE },
    },
    select: {
      id: true,
      academyId: true,
      slug: true,
      title: true,
      priceMinor: true,
      currency: true,
      isEnrollmentOpen: true,
      maxSeats: true,
    },
  });

  if (!course) {
    throw new NotFoundError("Course not found.");
  }

  if (course.priceMinor < 100) {
    throw new ValidationError("This course price is below the minimum online checkout amount (₹1).");
  }

  const resolvedBatch = input.batchId
    ? await prisma.batch.findFirst({
        where: {
          id: input.batchId,
          courseId: course.id,
          academyId: course.academyId,
          status: PublishStatus.PUBLISHED,
          isEnrollmentOpen: true,
        },
        select: { id: true },
      })
    : await prisma.batch.findFirst({
        where: {
          courseId: course.id,
          academyId: course.academyId,
          status: PublishStatus.PUBLISHED,
          isEnrollmentOpen: true,
        },
        orderBy: { createdAt: "asc" },
        select: { id: true },
      });

  if (!course.isEnrollmentOpen) {
    throw new ForbiddenError("Enrollment is currently closed for this course.");
  }

  const existingEnrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: course.id } },
    select: { status: true },
  });
  if (existingEnrollment?.status === EnrollmentStatus.ACTIVE) {
    throw new ConflictError("You are already enrolled in this course.");
  }

  if (course.maxSeats !== null) {
    const activeCount = await prisma.enrollment.count({
      where: { courseId: course.id, status: EnrollmentStatus.ACTIVE },
    });
    if (activeCount >= course.maxSeats) {
      throw new ForbiddenError("All seats for this cohort are currently filled.");
    }
  }

  const now = new Date();
  const existingOrder = await prisma.order.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
    select: {
      id: true,
      userId: true,
      courseId: true,
      receiptNumber: true,
      providerOrderId: true,
      totalAmountMinor: true,
      currency: true,
      status: true,
      expiresAt: true,
    },
  });

  if (existingOrder) {
    if (existingOrder.userId !== userId || existingOrder.courseId !== course.id) {
      throw new ConflictError("Invalid idempotency key for this checkout session.");
    }
    if (existingOrder.status === OrderStatus.PENDING && existingOrder.expiresAt > now) {
      if (existingOrder.providerOrderId) {
        const publicKeyId = process.env.RAZORPAY_KEY_ID ?? "";
        return {
          orderId: existingOrder.id,
          receiptNumber: existingOrder.receiptNumber,
          provider: "razorpay" as const,
          providerOrderId: existingOrder.providerOrderId,
          publicKeyId,
          isTestMode: getRazorpayKeyMode(publicKeyId) === "test",
          amountMinor: existingOrder.totalAmountMinor,
          currency: existingOrder.currency.trim(),
          courseTitle: course.title,
        };
      }

      try {
        const gatewayOrder = await provider.createOrder({
          amountMinor: existingOrder.totalAmountMinor,
          currency: existingOrder.currency,
          receipt: existingOrder.receiptNumber,
          notes: {
            orderId: existingOrder.id,
            courseId: course.id,
            userId,
          },
        });
        await prisma.order.update({
          where: { id: existingOrder.id },
          data: { providerOrderId: gatewayOrder.providerOrderId },
        });
        return {
          orderId: existingOrder.id,
          receiptNumber: existingOrder.receiptNumber,
          provider: gatewayOrder.provider,
          providerOrderId: gatewayOrder.providerOrderId,
          publicKeyId: gatewayOrder.publicKeyId,
          isTestMode: getRazorpayKeyMode(gatewayOrder.publicKeyId) === "test",
          amountMinor: existingOrder.totalAmountMinor,
          currency: existingOrder.currency.trim(),
          courseTitle: course.title,
        };
      } catch (err) {
        await prisma.order.update({
          where: { id: existingOrder.id },
          data: {
            status: OrderStatus.FAILED,
            failureReason: "Payment gateway order creation failed",
          },
        });
        throw err;
      }
    }

    throw new ConflictError(
      "This checkout session can no longer be resumed. Refresh the page and try again.",
    );
  }

  const expiresAt = new Date(Date.now() + ORDER_EXPIRY_MINUTES * 60 * 1000);
  const draftOrder = await prisma.order.create({
    data: {
      idempotencyKey: input.idempotencyKey,
      academyId: course.academyId,
      userId,
      courseId: course.id,
      batchId: resolvedBatch?.id ?? null,
      courseTitleSnapshot: course.title,
      provider: "razorpay",
      unitPriceMinor: course.priceMinor,
      discountMinor: 0,
      taxMinor: 0,
      totalAmountMinor: course.priceMinor,
      currency: course.currency,
      status: OrderStatus.PENDING,
      expiresAt,
    },
    select: {
      id: true,
      receiptNumber: true,
      totalAmountMinor: true,
      currency: true,
    },
  });

  try {
    const gatewayOrder = await provider.createOrder({
      amountMinor: draftOrder.totalAmountMinor,
      currency: draftOrder.currency,
      receipt: draftOrder.receiptNumber,
      notes: {
        orderId: draftOrder.id,
        courseId: course.id,
        userId,
      },
    });

    await prisma.order.update({
      where: { id: draftOrder.id },
      data: { providerOrderId: gatewayOrder.providerOrderId },
    });

    return {
      orderId: draftOrder.id,
      receiptNumber: draftOrder.receiptNumber,
      provider: gatewayOrder.provider,
      providerOrderId: gatewayOrder.providerOrderId,
      publicKeyId: gatewayOrder.publicKeyId,
      isTestMode: getRazorpayKeyMode(gatewayOrder.publicKeyId) === "test",
      amountMinor: draftOrder.totalAmountMinor,
      currency: draftOrder.currency.trim(),
      courseTitle: course.title,
    };
  } catch (err) {
    await prisma.order.update({
      where: { id: draftOrder.id },
      data: {
        status: OrderStatus.FAILED,
        failureReason: "Payment gateway order creation failed",
      },
    });
    throw err;
  }
}

export interface FulfillPaidOrderParams {
  orderId: string;
  provider: string;
  providerPaymentId: string;
  providerEventId?: string;
  eventType: string;
  paidAmountMinor: number;
  paidCurrency: string;
  rawPayload: Prisma.InputJsonValue;
}

/**
 * Concurrency-safe shared fulfillment used by both client checkout callback and async webhooks.
 * Locks the Order row FOR UPDATE, validates amount & currency, marks PAID, upserts Enrollment,
 * records PaymentEvent, and enqueues an outbox email in one atomic transaction.
 */
export async function fulfillPaidOrder(params: FulfillPaidOrderParams) {
  const result = await prisma.$transaction(async (tx) => {
    const lockedRows = await tx.$queryRaw<LockedOrderRow[]>`
      SELECT id, academy_id, user_id, course_id, batch_id, course_title_snapshot, total_amount_minor, currency, status, receipt_number, provider_order_id
      FROM orders
      WHERE id = ${params.orderId}::uuid
      FOR UPDATE
    `;

    const order = lockedRows[0];
    if (!order) {
      throw new NotFoundError("Order not found.");
    }

    if (params.providerEventId) {
      await tx.paymentEvent.upsert({
        where: { providerEventId: params.providerEventId },
        update: {},
        create: {
          orderId: order.id,
          provider: params.provider,
          providerEventId: params.providerEventId,
          eventType: params.eventType,
          payload: params.rawPayload,
        },
      });
    }

    if (order.status === OrderStatus.PAID) {
      const existing = await tx.enrollment.findUnique({
        where: { userId_courseId: { userId: order.user_id, courseId: order.course_id } },
        select: { id: true, status: true },
      });
      return { alreadyFulfilled: true, enrollmentId: existing?.id ?? null };
    }

    if (order.status !== OrderStatus.PENDING && order.status !== OrderStatus.FAILED) {
      throw new ConflictError(`Order cannot be fulfilled from status ${order.status}.`);
    }

    const expectedCurrency = order.currency.trim().toUpperCase();
    const receivedCurrency = params.paidCurrency.trim().toUpperCase();

    if (
      params.paidAmountMinor !== order.total_amount_minor ||
      receivedCurrency !== expectedCurrency
    ) {
      await tx.order.update({
        where: { id: order.id },
        data: {
          status: OrderStatus.FAILED,
          failureReason: `Amount/currency mismatch (expected ${order.total_amount_minor} ${expectedCurrency}, got ${params.paidAmountMinor} ${receivedCurrency})`,
        },
      });
      throw new ValidationError("Payment amount or currency did not match order.");
    }

    const now = new Date();
    const updatedOrder = await tx.order.updateMany({
      where: {
        id: order.id,
        status: { in: [OrderStatus.PENDING, OrderStatus.FAILED] },
      },
      data: {
        status: OrderStatus.PAID,
        providerPaymentId: params.providerPaymentId,
        paidAt: now,
        failureReason: null,
      },
    });

    if (updatedOrder.count !== 1) {
      return { alreadyFulfilled: true, enrollmentId: null };
    }

    const enrollment = await tx.enrollment.upsert({
      where: {
        userId_courseId: {
          userId: order.user_id,
          courseId: order.course_id,
        },
      },
      update: {
        academyId: order.academy_id,
        batchId: order.batch_id,
        orderId: order.id,
        source: EnrollmentSource.PAYMENT,
        status: EnrollmentStatus.ACTIVE,
        revokedAt: null,
        revokedReason: null,
      },
      create: {
        academyId: order.academy_id,
        userId: order.user_id,
        courseId: order.course_id,
        batchId: order.batch_id,
        orderId: order.id,
        source: EnrollmentSource.PAYMENT,
        status: EnrollmentStatus.ACTIVE,
      },
      select: { id: true },
    });

    await tx.feeInvoice.upsert({
      where: { invoiceNumber: `INV-${order.receipt_number}` },
      update: {
        status: InvoiceStatus.PAID,
        paidAt: now,
      },
      create: {
        invoiceNumber: `INV-${order.receipt_number}`,
        academyId: order.academy_id,
        userId: order.user_id,
        courseId: order.course_id,
        batchId: order.batch_id,
        orderId: order.id,
        title: `Course Enrollment: ${order.course_title_snapshot}`,
        amountMinor: order.total_amount_minor,
        currency: order.currency,
        paidAt: now,
        status: InvoiceStatus.PAID,
      },
    });

    const user = await tx.user.findUnique({
      where: { id: order.user_id },
      select: { email: true, name: true },
    });

    const outboxJob = await tx.outboxJob.create({
      data: {
        jobType: "SEND_ENROLLMENT_EMAIL",
        payload: {
          userId: order.user_id,
          email: user?.email ?? "",
          name: user?.name ?? "",
          courseId: order.course_id,
          courseTitle: order.course_title_snapshot,
          receiptNumber: order.receipt_number,
        },
      },
      select: { id: true },
    });

    return {
      alreadyFulfilled: false,
      enrollmentId: enrollment.id,
      outboxJobId: outboxJob?.id ?? null,
    };
  });

  if (result && "outboxJobId" in result && result.outboxJobId) {
    await tryDispatchOutboxJobNow(result.outboxJobId);
  }

  return {
    alreadyFulfilled: result.alreadyFulfilled,
    enrollmentId: result.enrollmentId,
  };
}

/**
 * Verifies the client Razorpay payment callback and delegates to `fulfillPaidOrder`.
 */
export async function verifyClientCheckoutCallback(
  userId: string,
  input: VerifyCheckoutInput,
  provider: PaymentProvider = new RazorpayPaymentProvider(),
) {
  const order = await prisma.order.findUnique({
    where: { id: input.orderId },
    select: {
      id: true,
      userId: true,
      providerOrderId: true,
      totalAmountMinor: true,
      currency: true,
      course: { select: { slug: true } },
    },
  });

  if (!order) {
    throw new NotFoundError("Order not found.");
  }

  if (order.userId !== userId) {
    throw new ForbiddenError("This order belongs to another account.");
  }

  if (!order.providerOrderId || order.providerOrderId !== input.providerOrderId) {
    throw new ValidationError("Gateway order reference mismatch.");
  }

  const valid = provider.verifyCheckoutSignature({
    providerOrderId: input.providerOrderId,
    providerPaymentId: input.providerPaymentId,
    signature: input.signature,
  });

  if (!valid) {
    throw new UnauthorizedError("Payment signature verification failed.");
  }

  const fulfillment = await fulfillPaidOrder({
    orderId: order.id,
    provider: "razorpay",
    providerPaymentId: input.providerPaymentId,
    eventType: "client.checkout.verified",
    paidAmountMinor: order.totalAmountMinor,
    paidCurrency: order.currency,
    rawPayload: {
      providerOrderId: input.providerOrderId,
      providerPaymentId: input.providerPaymentId,
    },
  });

  return {
    ...fulfillment,
    courseSlug: order.course.slug,
  };
}

/**
 * Marks a refunded order REFUNDED and revokes student enrollment atomically.
 */
export async function processOrderRefund(params: {
  providerOrderId: string;
  providerEventId: string;
  rawPayload: Prisma.InputJsonValue;
}) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { providerOrderId: params.providerOrderId },
      select: { id: true, userId: true, courseId: true },
    });

    if (!order) {
      return { processed: false };
    }

    await tx.paymentEvent.upsert({
      where: { providerEventId: params.providerEventId },
      update: {},
      create: {
        orderId: order.id,
        provider: "razorpay",
        providerEventId: params.providerEventId,
        eventType: "refund.processed",
        payload: params.rawPayload,
      },
    });

    const now = new Date();
    await tx.order.update({
      where: { id: order.id },
      data: {
        status: OrderStatus.REFUNDED,
        refundedAt: now,
      },
    });

    await tx.enrollment.updateMany({
      where: {
        userId: order.userId,
        courseId: order.courseId,
        status: EnrollmentStatus.ACTIVE,
      },
      data: {
        status: EnrollmentStatus.REVOKED,
        revokedAt: now,
        revokedReason: "Payment refunded",
      },
    });

    return { processed: true };
  });
}
