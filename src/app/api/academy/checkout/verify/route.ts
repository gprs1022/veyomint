import { NextRequest } from "next/server";
import { requireUser } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { verifyCheckoutSchema } from "@/modules/billing/billing.schema";
import { verifyClientCheckoutCallback } from "@/modules/billing/billing.service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const session = await requireUser();
    const body = await req.json();
    const input = verifyCheckoutSchema.parse(body);
    const result = await verifyClientCheckoutCallback(session.user.id, input);

    return apiOk(result, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
