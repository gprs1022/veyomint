import { prisma } from "@/lib/db";
import { NotFoundError } from "@/lib/http";

const invoiceDocumentSelect = {
  id: true,
  invoiceNumber: true,
  title: true,
  amountMinor: true,
  currency: true,
  status: true,
  dueDate: true,
  paidAt: true,
  createdAt: true,
  notes: true,
  orderId: true,
  academy: { select: { name: true } },
  course: { select: { title: true, slug: true } },
  user: { select: { name: true, email: true } },
} as const;

const orderDocumentSelect = {
  id: true,
  receiptNumber: true,
  courseTitleSnapshot: true,
  totalAmountMinor: true,
  unitPriceMinor: true,
  discountMinor: true,
  taxMinor: true,
  currency: true,
  status: true,
  paidAt: true,
  createdAt: true,
  provider: true,
  academy: { select: { name: true } },
  course: { select: { slug: true } },
  user: { select: { name: true, email: true } },
} as const;

export type StudentFeeInvoiceDocument = NonNullable<
  Awaited<ReturnType<typeof getStudentFeeInvoiceForDocument>>
>;
export type StudentPaymentOrderDocument = NonNullable<
  Awaited<ReturnType<typeof getStudentPaymentOrderForDocument>>
>;

export async function getStudentFeeInvoiceForDocument(userId: string, invoiceId: string) {
  return prisma.feeInvoice.findFirst({
    where: { id: invoiceId, userId },
    select: invoiceDocumentSelect,
  });
}

export async function getStudentPaymentOrderForDocument(userId: string, orderId: string) {
  return prisma.order.findFirst({
    where: { id: orderId, userId },
    select: orderDocumentSelect,
  });
}

/** Throws when the invoice is missing or not owned by the student. */
export async function requireStudentFeeInvoice(userId: string, invoiceId: string) {
  const invoice = await getStudentFeeInvoiceForDocument(userId, invoiceId);
  if (!invoice) {
    throw new NotFoundError("Invoice not found.");
  }
  return invoice;
}

/** Throws when the order is missing or not owned by the student. */
export async function requireStudentPaymentOrder(userId: string, orderId: string) {
  const order = await getStudentPaymentOrderForDocument(userId, orderId);
  if (!order) {
    throw new NotFoundError("Payment record not found.");
  }
  return order;
}