import { NextRequest } from "next/server";
import {
  apiOk,
  getClientIp,
  handleApiError,
  PRIVATE_NO_STORE_HEADERS,
} from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { resetPasswordSchema } from "@/modules/auth/auth.schema";
import { resetPasswordWithToken } from "@/modules/auth/auth.service";
import { SESSION_COOKIE_NAME } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const ip = getClientIp(req);
    enforceRateLimit({
      key: `auth:reset:${ip}`,
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });

    const body = await req.json();
    const { token, password } = resetPasswordSchema.parse(body);

    await resetPasswordWithToken(token, password);

    const response = apiOk(
      { message: "Password updated. Please sign in with your new password." },
      { status: 200, headers: PRIVATE_NO_STORE_HEADERS },
    );
    response.cookies.set(SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
