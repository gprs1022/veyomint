import { describe, expect, it } from "vitest";
import { InvoiceStatus, OrderStatus } from "@prisma/client";
import { isPaidPaymentReceipt, summarizeAcademyBilling } from "@/modules/academy/billing-summary";

describe("summarizeAcademyBilling", () => {
  it("separates pending invoice totals from paid receipt totals", () => {
    const summary = summarizeAcademyBilling(
      [
        { status: InvoiceStatus.PENDING, amountMinor: 50_000 },
        { status: InvoiceStatus.PAID, amountMinor: 20_000 },
      ],
      [{ status: OrderStatus.PAID, totalAmountMinor: 299_900 }],
    );
    expect(summary.pendingInvoiceCount).toBe(1);
    expect(summary.pendingInvoiceTotalMinor).toBe(50_000);
    expect(summary.paidInvoiceTotalMinor).toBe(20_000);
    expect(summary.paymentReceiptTotalMinor).toBe(299_900);
    expect(summary.paymentReceiptCount).toBe(1);
  });

  it("does not count pending orders as receipts", () => {
    const summary = summarizeAcademyBilling(
      [],
      [
        { status: OrderStatus.PENDING, totalAmountMinor: 100 },
        { status: OrderStatus.FAILED, totalAmountMinor: 200 },
      ],
    );
    expect(summary.paymentReceiptCount).toBe(0);
    expect(summary.paymentReceiptTotalMinor).toBe(0);
  });
});

describe("isPaidPaymentReceipt", () => {
  it("only treats PAID as receipt-eligible", () => {
    expect(isPaidPaymentReceipt(OrderStatus.PAID)).toBe(true);
    expect(isPaidPaymentReceipt(OrderStatus.PENDING)).toBe(false);
  });
});