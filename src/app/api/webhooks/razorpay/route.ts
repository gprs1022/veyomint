import { NextRequest } from "next/server";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { handleRazorpayWebhook } from "@/modules/billing/webhook.service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const rawBody = await req.text();
    const signatureHeader = req.headers.get("x-razorpay-signature") ?? "";
    const eventIdHeader = req.headers.get("x-razorpay-event-id") ?? undefined;

    const result = await handleRazorpayWebhook({
      rawBody,
      signatureHeader,
      eventIdHeader,
    });

    return apiOk(result, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
