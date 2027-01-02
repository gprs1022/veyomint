import { describe, expect, it, vi } from "vitest";
import { NotFoundError } from "@/lib/http";

vi.mock("@/lib/db", () => ({
  prisma: {
    feeInvoice: { findFirst: vi.fn() },
    order: { findFirst: vi.fn() },
  },
}));

import { prisma } from "@/lib/db";
import {
  getStudentFeeInvoiceForDocument,
  getStudentPaymentOrderForDocument,
  requireStudentFeeInvoice,
  requireStudentPaymentOrder,
} from "@/modules/academy/student-billing.repo";

const userA = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const userB = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const invoiceId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const orderId = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";

describe("student billing document ownership", () => {
  it("loads invoice only when userId matches", async () => {
    vi.mocked(prisma.feeInvoice.findFirst).mockResolvedValueOnce({
      id: invoiceId,
      userId: userA,
    } as never);
    const row = await getStudentFeeInvoiceForDocument(userA, invoiceId);
    expect(row).toBeTruthy();
    expect(prisma.feeInvoice.findFirst).toHaveBeenCalledWith({
      where: { id: invoiceId, userId: userA },
      select: expect.any(Object),
    });
  });

  it("returns null invoice for other user scope query", async () => {
    vi.mocked(prisma.feeInvoice.findFirst).mockResolvedValueOnce(null);
    const row = await getStudentFeeInvoiceForDocument(userB, invoiceId);
    expect(row).toBeNull();
  });

  it("requireStudentFeeInvoice throws when missing", async () => {
    vi.mocked(prisma.feeInvoice.findFirst).mockResolvedValueOnce(null);
    await expect(requireStudentFeeInvoice(userB, invoiceId)).rejects.toBeInstanceOf(NotFoundError);
  });

  it("scopes payment orders by userId", async () => {
    vi.mocked(prisma.order.findFirst).mockResolvedValueOnce(null);
    await getStudentPaymentOrderForDocument(userB, orderId);
    expect(prisma.order.findFirst).toHaveBeenCalledWith({
      where: { id: orderId, userId: userB },
      select: expect.any(Object),
    });
  });

  it("requireStudentPaymentOrder throws when missing", async () => {
    vi.mocked(prisma.order.findFirst).mockResolvedValueOnce(null);
    await expect(requireStudentPaymentOrder(userA, orderId)).rejects.toBeInstanceOf(NotFoundError);
  });
});