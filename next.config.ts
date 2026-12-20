import type { NextConfig } from "next";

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

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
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
    ];
  },
};

export default nextConfig;
