import { NextRequest } from "next/server";
import {
  apiOk,
  getClientIp,
  handleApiError,
  PRIVATE_NO_STORE_HEADERS,
} from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { resendVerificationSchema } from "@/modules/auth/auth.schema";
import { resendEmailVerification } from "@/modules/auth/auth.service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const ip = getClientIp(req);
    const body = await req.json();
    const input = resendVerificationSchema.parse(body);

    enforceRateLimit({
      key: `auth:resend-verification:${ip}:${input.email}`,
      limit: 3,
      windowMs: 15 * 60 * 1000,
    });

    await resendEmailVerification(input.email, input.callbackUrl);

    return apiOk(
      {
        message:
          "If an unverified account exists for that email, a fresh verification link has been sent.",
      },
      { headers: PRIVATE_NO_STORE_HEADERS },
    );
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
