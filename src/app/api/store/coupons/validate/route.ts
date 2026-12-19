import { NextRequest } from "next/server";
import { apiOk, getClientIp, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { validateCouponSchema } from "@/modules/store/store.schema";
import { validateStoreCoupon } from "@/modules/store/store.service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    enforceRateLimit({ key: `store:coupon:${getClientIp(req)}`, limit: 20, windowMs: 60_000 });
    const body = await req.json();
    const input = validateCouponSchema.parse(body);
    const result = await validateStoreCoupon(input);
    return apiOk(result, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
