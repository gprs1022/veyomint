import { NextRequest } from "next/server";
import {
  apiOk,
  getClientIp,
  handleApiError,
  PRIVATE_NO_STORE_HEADERS,
} from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { registerSchema } from "@/modules/auth/auth.schema";
import { registerStudent } from "@/modules/auth/auth.service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const ip = getClientIp(req);
    enforceRateLimit({
      key: `auth:register:${ip}`,
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });

    const body = await req.json();
    const input = registerSchema.parse(body);

    const { user, verificationRequired } = await registerStudent(input);

    return apiOk(
      {
        user,
        verificationRequired,
        message: "Account created. Please check your email to verify your address before signing in.",
      },
      { status: 201, headers: PRIVATE_NO_STORE_HEADERS },
    );
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
