import { NextRequest } from "next/server";
import { requireUser } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { createCheckoutSchema } from "@/modules/billing/billing.schema";
import { initiateCourseCheckout } from "@/modules/billing/billing.service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const session = await requireUser();
    enforceRateLimit({
      key: `academy:checkout:${session.user.id}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });

    const body = await req.json();
    const input = createCheckoutSchema.parse(body);
    const checkoutOrder = await initiateCourseCheckout(session.user.id, input);

    return apiOk(checkoutOrder, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
