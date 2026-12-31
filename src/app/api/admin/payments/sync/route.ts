import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { syncSinglePaymentOrder } from "@/modules/billing/reconcile-payments.service";

export const dynamic = "force-dynamic";

const bodySchema = z.object({
  scope: z.enum(["academy", "store"]),
  orderId: z.string().uuid(),
});

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    await requireAdmin();
    const body = await req.json();
    const input = bodySchema.parse(body);
    const result = await syncSinglePaymentOrder(input);
    return apiOk(result, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}