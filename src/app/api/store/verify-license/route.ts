import { NextRequest } from "next/server";
import { apiOk, getClientIp, handleApiError, NotFoundError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { licenseVerifySchema } from "@/modules/store/store.schema";
import { verifyPublicLicenseCode } from "@/modules/store/store.service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    enforceRateLimit({ key: `store:license-verify:${getClientIp(req)}`, limit: 20, windowMs: 60_000 });
    const body = await req.json();
    const input = licenseVerifySchema.parse(body);
    const result = await verifyPublicLicenseCode(input.code);
    if (!result) {
      throw new NotFoundError("No license record found for this code.");
    }
    return apiOk(result, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
