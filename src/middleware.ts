import { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE_NAME = "veyomint_session";

const PROTECTED_PAGE_PREFIXES = [
  "/admin",
  "/account",
  "/super-admin",
  "/academy-admin",
  "/academy/dashboard",
  "/academy/billing",
  "/academy/profile",
];

const NOINDEX_PREFIXES = [
  "/admin",
  "/account",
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
  "/store/cart",
  "/store/checkout",
  "/store/account",
];

const STORE_HOSTS = new Set(["store.veyomint.com", "store.localhost:3000"]);
const STORE_PASSTHROUGH_PREFIXES = [
  "/store",
  "/api",
  "/_next",
  "/login",
  "/register",
  "/creative",
  "/academy",
  "/services",
  "/contact",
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
  const host = (req.headers.get("host") ?? "").toLowerCase();
  const isStoreSubdomain = STORE_HOSTS.has(host) || host.startsWith("store.veyomint.");

  if (isStoreSubdomain && !matchesPrefix(pathname, STORE_PASSTHROUGH_PREFIXES)) {
    const rewriteUrl = req.nextUrl.clone();
    rewriteUrl.pathname = pathname === "/" ? "/store" : `/store${pathname}`;
    const rewriteResponse = NextResponse.rewrite(rewriteUrl, {
      request: { headers: requestHeaders },
    });
    rewriteResponse.headers.set("x-request-id", requestId);
    if (matchesPrefix(rewriteUrl.pathname, NOINDEX_PREFIXES)) {
      rewriteResponse.headers.set("X-Robots-Tag", "noindex, nofollow");
    }
    return rewriteResponse;
  }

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
