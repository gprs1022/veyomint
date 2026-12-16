import type { Metadata } from "next";
import "@fontsource-variable/outfit";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { AnalyticsScripts } from "@/components/analytics/AnalyticsScripts";

const THEME_INIT_SCRIPT = `(function(){try{var k='veyomint-theme';var s=localStorage.getItem(k);var t=(s==='light'||s==='dark')?s:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`;

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.NEXT_PUBLIC_APP_URL ??
  "https://veyomint.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Veyomint — Technology Company & Creator Studio",
    template: "%s | Veyomint",
  },
  description:
    "Veyomint builds mobile apps, full-stack web platforms, AI automation, 2D/3D animation, and trains creators through Veyomint Academy.",
  icons: {
    icon: "/favicon.png",
  },
  openGraph: {
    type: "website",
    siteName: "Veyomint",
    title: "Veyomint — Technology Company & Creator Studio",
    description:
      "Engineering Technology. Designing Experiences. Creating the Future — software engineering, 2D/3D animation, digital products, and Veyomint Academy.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Veyomint" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Veyomint — Technology Company & Creator Studio",
    description:
      "Software engineering, AI automation, 2D/3D animation, digital products, and Veyomint Academy.",
    images: ["/og-image.png"],
  },
  ...(process.env.NEXT_PUBLIC_BING_VERIFICATION
    ? {
        verification: {
          other: {
            "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION,
          },
        },
      }
    : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased">
        {children}
        <AnalyticsScripts
          gtmId={process.env.NEXT_PUBLIC_GTM_ID}
          gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}
        />
      </body>
    </html>
  );
}
