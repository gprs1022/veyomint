import { NextRequest } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { getPaymentOrderStatusForUser } from "@/modules/billing/payment-order-status.service";

export const dynamic = "force-dynamic";

const querySchema = z.object({
  orderId: z.string().uuid(),
  scope: z.enum(["academy", "store"]),
});

export async function GET(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const session = await requireUser();
    const parsed = querySchema.parse({
      orderId: req.nextUrl.searchParams.get("orderId"),
      scope: req.nextUrl.searchParams.get("scope"),
    });
    const status = await getPaymentOrderStatusForUser({
      scope: parsed.scope,
      orderId: parsed.orderId,
      userId: session.user.id,
    });
    return apiOk(status, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}