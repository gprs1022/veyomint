import path from "node:path";
import { fileURLToPath } from "node:url";

import type { NextConfig } from "next";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const imageKitRemoteHostname = (() => {
  const raw = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT?.trim();
  if (!raw) return null;
  try {
    return new URL(raw).hostname.toLowerCase();
  } catch {
    return null;
  }
})();

const imageRemotePatterns = [
  {
    protocol: "https" as const,
    hostname: "ik.imagekit.io",
  },
  ...(imageKitRemoteHostname && imageKitRemoteHostname !== "ik.imagekit.io"
    ? [
        {
          protocol: "https" as const,
          hostname: imageKitRemoteHostname,
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  outputFileTracingRoot: projectRoot,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
    remotePatterns: imageRemotePatterns,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  // Dev-only: proxy browser /api/* calls to a deployed backend when API_PROXY_TARGET is set
  // (e.g. https://veyomint.com/api). beforeFiles so it wins over local route handlers.
  async rewrites() {
    const target = process.env.API_PROXY_TARGET?.trim().replace(/\/+$/, "");
    if (process.env.NODE_ENV !== "development" || !target) return [];
    return {
      beforeFiles: [{ source: "/api/:path*", destination: `${target}/:path*` }],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      {
        source: "/about/company",
        destination: "/about",
        permanent: true,
      },
      {
        source: "/about/team",
        destination: "/team",
        permanent: true,
      },
      {
        source: "/technologies",
        destination: "/services/technology",
        permanent: true,
      },
      {
        source: "/insights",
        destination: "/blog",
        permanent: true,
      },
      {
        source: "/insights/:slug",
        destination: "/blog/:slug",
        permanent: true,
      },
      {
        source: "/kagazgo-privacy.html",
        destination: "/products/kagazgo/privacy",
        permanent: true,
      },
      {
        source: "/academy/profile",
        destination: "/account/profile",
        permanent: false,
      },
      {
        source: "/store/services",
        destination: "/services/creative#pricing",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
