import { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE_NAME = "veyomint_session";

const PROTECTED_PAGE_PREFIXES = ["/admin", "/academy/dashboard"];

export function middleware(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? crypto.randomUUID();
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-request-id", requestId);

  const { pathname, search } = req.nextUrl;
  const requiresAuthCookie = PROTECTED_PAGE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (requiresAuthCookie && !req.cookies.get(SESSION_COOKIE_NAME)?.value) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    const redirectResponse = NextResponse.redirect(loginUrl);
    redirectResponse.headers.set("x-request-id", requestId);
    redirectResponse.headers.set("Cache-Control", "no-store, private");
    return redirectResponse;
  }

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  response.headers.set("x-request-id", requestId);

  if (requiresAuthCookie) {
    response.headers.set("Cache-Control", "no-store, private");
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.png|products/|banner.png|logo.png).*)"],
};
