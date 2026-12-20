import { NextRequest } from "next/server";
import { requireUser } from "@/lib/auth/guards";
import { apiOk, getClientIp, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { storeVerifyPaymentSchema } from "@/modules/store/store.schema";
import { verifyAndFulfillStorePayment } from "@/modules/store/store.service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    enforceRateLimit({ key: `store:verify:${getClientIp(req)}`, limit: 15, windowMs: 5 * 60_000 });
    const session = await requireUser();
    const body = await req.json();
    const input = storeVerifyPaymentSchema.parse(body);
    const { order, licenses } = await verifyAndFulfillStorePayment(input, session.user.id);
    return apiOk(
      {
        orderNumber: order.orderNumber,
        status: order.status,
        licenses: licenses.map((l) => ({
          id: l.id,
          licenseCode: l.licenseCode,
          maxDownloads: l.maxDownloads,
        })),
      },
      { headers: PRIVATE_NO_STORE_HEADERS },
    );
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
