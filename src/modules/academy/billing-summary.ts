import type { InvoiceStatus, OrderStatus } from "@prisma/client";

type InvoiceRow = { status: InvoiceStatus; amountMinor: number };
type OrderRow = { status: OrderStatus; totalAmountMinor: number };

const PENDING_INVOICE: InvoiceStatus[] = ["PENDING", "OVERDUE"];

/** Separate totals — never sum invoices and orders together (different business meaning). */
export function summarizeAcademyBilling(invoices: InvoiceRow[], orders: OrderRow[]) {
  const pendingInvoices = invoices.filter((i) => PENDING_INVOICE.includes(i.status));
  const paidInvoices = invoices.filter((i) => i.status === "PAID");
  const paidOrders = orders.filter((o) => o.status === "PAID");

  return {
    pendingInvoiceCount: pendingInvoices.length,
    pendingInvoiceTotalMinor: pendingInvoices.reduce((s, i) => s + i.amountMinor, 0),
    paidInvoiceCount: paidInvoices.length,
    paidInvoiceTotalMinor: paidInvoices.reduce((s, i) => s + i.amountMinor, 0),
    paymentReceiptCount: paidOrders.length,
    paymentReceiptTotalMinor: paidOrders.reduce((s, o) => s + o.totalAmountMinor, 0),
  };
}

export function isPaidPaymentReceipt(status: OrderStatus): boolean {
  return status === "PAID";
}