import { NextRequest } from "next/server";
import {
  apiOk,
  getClientIp,
  handleApiError,
  PRIVATE_NO_STORE_HEADERS,
} from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { forgotPasswordSchema } from "@/modules/auth/auth.schema";
import { requestPasswordReset } from "@/modules/auth/auth.service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const ip = getClientIp(req);
    const body = await req.json();
    const { email } = forgotPasswordSchema.parse(body);

    enforceRateLimit({
      key: `auth:forgot:${ip}:${email}`,
      limit: 3,
      windowMs: 15 * 60 * 1000,
    });

    await requestPasswordReset(email);

    return apiOk(
      {
        message:
          "If an account exists for that email, we sent a password reset link. Check your inbox.",
      },
      { status: 200, headers: PRIVATE_NO_STORE_HEADERS },
    );
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
