import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/guards";
import { handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { buildPaymentReconciliationCsv } from "@/modules/billing/payment-reconciliation-report";

export const dynamic = "force-dynamic";

const querySchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/),
});

export async function GET(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    await requireAdmin();
    const { month } = querySchema.parse({
      month: req.nextUrl.searchParams.get("month") ?? "",
    });
    const csv = await buildPaymentReconciliationCsv(month);
    return new Response(csv, {
      status: 200,
      headers: {
        ...PRIVATE_NO_STORE_HEADERS,
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="veyomint-payments-${month}.csv"`,
      },
    });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}