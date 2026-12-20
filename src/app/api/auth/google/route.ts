import { NextRequest } from "next/server";
import {
  apiOk,
  AppError,
  getClientIp,
  handleApiError,
  PRIVATE_NO_STORE_HEADERS,
} from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { buildSessionCookieOptions } from "@/lib/auth/session";
import { resolvePostLoginPath } from "@/lib/auth/post-login";
import { googleSignInSchema } from "@/modules/auth/auth.schema";
import { signInWithGoogle } from "@/modules/auth/google.service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    if (!clientId) {
      return handleApiError(
        new AppError(503, "INTERNAL_ERROR", "Google sign-in is not configured."),
        requestId,
        PRIVATE_NO_STORE_HEADERS,
      );
    }

    const ip = getClientIp(req);
    enforceRateLimit({ key: `auth:google:${ip}`, limit: 10, windowMs: 15 * 60_000 });

    const body = await req.json();
    const input = googleSignInSchema.parse(body);
    const { user, rawToken, expiresAt } = await signInWithGoogle({
      idToken: input.credential,
      clientId,
      customerRole: input.customerRole,
      meta: {
        ipAddress: ip,
        userAgent: req.headers.get("user-agent"),
      },
    });

    const redirectTo = await resolvePostLoginPath({
      userId: user.id,
      role: user.role,
      customerRole: user.customerRole,
      callbackUrl: input.callbackUrl,
    });

    const response = apiOk({ user, redirectTo }, { headers: PRIVATE_NO_STORE_HEADERS });
    response.cookies.set(
      buildSessionCookieOptions(expiresAt).name,
      rawToken,
      buildSessionCookieOptions(expiresAt),
    );
    return response;
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}