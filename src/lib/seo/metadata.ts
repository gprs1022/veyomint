import type { Metadata } from "next";

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "https://veyomint.com";
  return raw.replace(/\/+$/, "");
}

export function buildCanonicalUrl(path: string): string {
  const base = getSiteUrl();
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? `${base}/` : `${base}${normalized}`;
}

export const NOINDEX_ROBOTS: NonNullable<Metadata["robots"]> = {
  index: false,
  follow: false,
  googleBot: {
    index: false,
    follow: false,
  },
};

export const INDEX_ROBOTS: NonNullable<Metadata["robots"]> = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
};

export interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  canonicalUrl?: string | null;
  ogImageUrl?: string | null;
  type?: "website" | "article" | "profile";
  noIndex?: boolean;
  keywords?: string[];
  publishedTime?: string;
  modifiedTime?: string;
}

export function buildPageMetadata(input: PageMetadataInput): Metadata {
  const canonical = input.canonicalUrl?.trim() || buildCanonicalUrl(input.path);
  const ogImage = input.ogImageUrl?.trim() || "/og-image.png";
  const resolvedTitle = input.absoluteTitle ? { absolute: input.title } : input.title;
  const fullOgTitle = input.absoluteTitle
    ? input.title
    : `${input.title} | Veyomint`;

  return {
    title: resolvedTitle,
    description: input.description,
    ...(input.keywords?.length ? { keywords: input.keywords } : {}),
    alternates: {
      canonical,
    },
    robots: input.noIndex ? NOINDEX_ROBOTS : INDEX_ROBOTS,
    openGraph: {
      type: input.type ?? "website",
      siteName: "Veyomint",
      url: canonical,
      title: fullOgTitle,
      description: input.description,
      ...(input.type === "article" && input.publishedTime
        ? {
            publishedTime: input.publishedTime,
            ...(input.modifiedTime ? { modifiedTime: input.modifiedTime } : {}),
          }
        : {}),
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: fullOgTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullOgTitle,
      description: input.description,
      images: [ogImage],
    },
  };
}
