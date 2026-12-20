import { NextRequest } from "next/server";
import {
  apiOk,
  getClientIp,
  handleApiError,
  PRIVATE_NO_STORE_HEADERS,
} from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { buildSessionCookieOptions } from "@/lib/auth/session";
import { loginSchema } from "@/modules/auth/auth.schema";
import { loginWithPassword } from "@/modules/auth/auth.service";
import { resolvePostLoginPath } from "@/lib/auth/post-login";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const ip = getClientIp(req);
    const body = await req.json();
    const input = loginSchema.parse(body);

    enforceRateLimit({
      key: `auth:login:${ip}:${input.email}`,
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });

    const { user, rawToken, expiresAt } = await loginWithPassword(input, {
      ipAddress: ip,
      userAgent: req.headers.get("user-agent"),
    });

    const redirectTo = await resolvePostLoginPath({
      userId: user.id,
      role: user.role,
      customerRole: user.customerRole,
      callbackUrl: input.callbackUrl,
    });

    const response = apiOk(
      { user, redirectTo },
      { status: 200, headers: PRIVATE_NO_STORE_HEADERS },
    );
    response.cookies.set(buildSessionCookieOptions(expiresAt).name, rawToken, buildSessionCookieOptions(expiresAt));
    return response;
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
