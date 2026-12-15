import { NextRequest } from "next/server";
import { apiOk, getClientIp, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { createJobApplicationSchema } from "@/modules/cms/inquiries.schema";
import { submitJobApplication } from "@/modules/cms/inquiries.service";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const ip = getClientIp(req);
    enforceRateLimit({
      key: `cms:careers-apply:${ip}`,
      limit: 3,
      windowMs: 10 * 60 * 1000,
    });

    const { slug } = await context.params;
    const body = await req.json();
    const input = createJobApplicationSchema.parse(body);
    const result = await submitJobApplication(slug, input);

    return apiOk(result, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
