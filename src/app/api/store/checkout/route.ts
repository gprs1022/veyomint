import { NextRequest } from "next/server";
import { apiOk, getClientIp, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { getCurrentSession } from "@/lib/auth/session";
import { storeCheckoutSchema } from "@/modules/store/store.schema";
import { createStoreCheckoutOrder } from "@/modules/store/store.service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    enforceRateLimit({ key: `store:checkout:${getClientIp(req)}`, limit: 10, windowMs: 5 * 60_000 });
    const session = process.env.DATABASE_URL ? await getCurrentSession() : null;
    const body = await req.json();
    const input = storeCheckoutSchema.parse(body);
    const order = await createStoreCheckoutOrder(input, session?.user.id ?? null);
    return apiOk(order, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
