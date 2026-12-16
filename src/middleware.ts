import { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE_NAME = "veyomint_session";

const PROTECTED_PAGE_PREFIXES = [
  "/admin",
  "/super-admin",
  "/academy-admin",
  "/academy/dashboard",
  "/academy/billing",
  "/academy/profile",
];

const NOINDEX_PREFIXES = [
  "/admin",
  "/super-admin",
  "/academy-admin",
  "/academy/dashboard",
  "/academy/checkout",
  "/academy/billing",
  "/academy/profile",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/certificates",
];

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function middleware(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? crypto.randomUUID();
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-request-id", requestId);

  const { pathname, search } = req.nextUrl;
  const requiresAuthCookie = matchesPrefix(pathname, PROTECTED_PAGE_PREFIXES);
  const isNoIndexRoute = matchesPrefix(pathname, NOINDEX_PREFIXES);

  if (requiresAuthCookie && !req.cookies.get(SESSION_COOKIE_NAME)?.value) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    const redirectResponse = NextResponse.redirect(loginUrl);
    redirectResponse.headers.set("x-request-id", requestId);
    redirectResponse.headers.set("Cache-Control", "no-store, private");
    redirectResponse.headers.set("X-Robots-Tag", "noindex, nofollow");
    return redirectResponse;
  }

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  response.headers.set("x-request-id", requestId);

  if (requiresAuthCookie) {
    response.headers.set("Cache-Control", "no-store, private");
  }
  if (isNoIndexRoute) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.png|products/|banner.png|logo.png).*)"],
};
