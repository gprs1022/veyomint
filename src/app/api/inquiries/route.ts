import { NextRequest } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import { apiOk, getClientIp, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { ensureClientCapability } from "@/modules/account/capabilities.service";
import { enforceRateLimit } from "@/lib/rate-limit";
import { createInquirySchema } from "@/modules/cms/inquiries.schema";
import { submitContactInquiry } from "@/modules/cms/inquiries.service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const ip = getClientIp(req);
    enforceRateLimit({
      key: `cms:inquiries:${ip}`,
      limit: 3,
      windowMs: 10 * 60 * 1000,
    });

    const body = await req.json();
    const input = createInquirySchema.parse(body);
    const session = await getCurrentSession();
    const result = await submitContactInquiry(input, {
      userId: session?.user.id,
    });
    if (session?.user.id) {
      await ensureClientCapability(session.user.id);
    }

    return apiOk(result, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
