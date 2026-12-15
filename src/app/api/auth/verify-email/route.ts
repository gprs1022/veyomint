import { NextRequest } from "next/server";
import {
  apiOk,
  getClientIp,
  handleApiError,
  PRIVATE_NO_STORE_HEADERS,
} from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { verifyEmailSchema } from "@/modules/auth/auth.schema";
import { verifyEmailWithToken } from "@/modules/auth/auth.service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const ip = getClientIp(req);
    enforceRateLimit({
      key: `auth:verify-email:${ip}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });

    const body = await req.json();
    const input = verifyEmailSchema.parse(body);
    const { email } = await verifyEmailWithToken(input.token);

    return apiOk(
      {
        verified: true,
        email,
        message: "Your email address has been verified. You can now sign in.",
      },
      { headers: PRIVATE_NO_STORE_HEADERS },
    );
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
