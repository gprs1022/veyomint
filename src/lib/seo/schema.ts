import { buildCanonicalUrl, getSiteUrl } from "@/lib/seo/metadata";

export const VEYOMINT_SAME_AS = [
  "https://www.instagram.com/veyomint",
  "https://www.linkedin.com/company/veyomint",
] as const;

export const VEYOMINT_AREA_SERVED = [
  "Noida",
  "Greater Noida",
  "Gurugram",
  "Delhi",
  "New Delhi",
  "Ghaziabad",
  "Faridabad",
  "Delhi NCR",
  "Bhopal",
  "Indore",
  "Jabalpur",
  "Gwalior",
  "Satna",
  "Rewa",
  "Ujjain",
  "Sagar",
  "Madhya Pradesh",
  "India",
] as const;

function resolveAbsoluteMediaUrl(url: string | null | undefined): string | undefined {
  if (!url?.trim()) return undefined;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return buildCanonicalUrl(url);
}

export function buildOrganizationGraphJsonLd(input?: {
  email?: string | null;
  telephone?: string | null;
  locality?: string | null;
}) {
  const siteUrl = getSiteUrl();
  const orgId = `${siteUrl}/#organization`;
  const logoUrl = buildCanonicalUrl("/logo.png");
  const areaServed = VEYOMINT_AREA_SERVED.map((name) => ({
    "@type": name === "India" ? "Country" : "Place",
    name,
  }));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: "Veyomint",
        url: `${siteUrl}/`,
        logo: logoUrl,
        description:
          "Veyomint is a Technology Company, Creative Studio, and Learning Academy delivering mobile apps, web platforms, AI automation, 2D/3D animation, and industry training.",
        sameAs: [...VEYOMINT_SAME_AS],
        ...(input?.email
          ? {
              contactPoint: {
                "@type": "ContactPoint",
                contactType: "customer support",
                email: input.email,
                ...(input.telephone ? { telephone: input.telephone } : {}),
                availableLanguage: ["English", "Hindi"],
              },
            }
          : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: "Veyomint",
        publisher: { "@id": orgId },
      },
      {
        "@type": "ProfessionalService",
        "@id": `${siteUrl}/#service`,
        name: "Veyomint — Technology Studio & Creative Studio",
        url: `${siteUrl}/`,
        image: buildCanonicalUrl("/og-image.png"),
        parentOrganization: { "@id": orgId },
        ...(input?.telephone ? { telephone: input.telephone } : {}),
        ...(input?.email ? { email: input.email } : {}),
        ...(input?.locality
          ? {
              address: {
                "@type": "PostalAddress",
                addressLocality: input.locality,
                addressCountry: "IN",
              },
            }
          : {}),
        areaServed,
        sameAs: [...VEYOMINT_SAME_AS],
      },
    ],
  };
}

export function buildServiceJsonLd(input: {
  title: string;
  description: string;
  path: string;
  serviceType: string;
}) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: input.title,
    description: input.description,
    serviceType: input.serviceType,
    url: buildCanonicalUrl(input.path),
    provider: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Veyomint",
      url: `${siteUrl}/`,
    },
    areaServed: VEYOMINT_AREA_SERVED.map((name) => ({
      "@type": name === "India" ? "Country" : "Place",
      name,
    })),
  };
}

export function buildSoftwareApplicationJsonLd(input: {
  name: string;
  description: string;
  path: string;
  applicationCategory?: string;
  operatingSystem?: string;
  imageUrl?: string | null;
}) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: input.name,
    description: input.description,
    url: buildCanonicalUrl(input.path),
    applicationCategory: input.applicationCategory ?? "MobileApplication",
    operatingSystem: input.operatingSystem ?? "Android, iOS, Web",
    ...(resolveAbsoluteMediaUrl(input.imageUrl)
      ? { image: resolveAbsoluteMediaUrl(input.imageUrl) }
      : {}),
    publisher: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Veyomint",
    },
  };
}

export function buildCreativeWorkJsonLd(input: {
  name: string;
  description: string;
  path: string;
  imageUrl?: string | null;
  category?: string;
  youtubeEmbedId?: string | null;
}) {
  const siteUrl = getSiteUrl();
  const resolvedImage = resolveAbsoluteMediaUrl(input.imageUrl);
  const items: Array<Record<string, unknown>> = [
    {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: input.name,
      description: input.description,
      url: buildCanonicalUrl(input.path),
      ...(input.category ? { genre: input.category } : {}),
      ...(resolvedImage ? { image: resolvedImage } : {}),
      creator: {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "Veyomint",
      },
    },
  ];

  if (input.youtubeEmbedId) {
    items.push({
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name: input.name,
      description: input.description,
      embedUrl: `https://www.youtube.com/embed/${input.youtubeEmbedId}`,
      contentUrl: `https://www.youtube.com/watch?v=${input.youtubeEmbedId}`,
      thumbnailUrl:
        resolvedImage ??
        `https://i.ytimg.com/vi/${input.youtubeEmbedId}/hqdefault.jpg`,
      publisher: {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "Veyomint",
      },
    });
  }

  return items;
}

export function buildProfilePageJsonLd(input: {
  name: string;
  jobTitle: string;
  description: string;
  path: string;
  imageUrl?: string | null;
  sameAs?: string[];
}) {
  const siteUrl = getSiteUrl();
  const resolvedImage = resolveAbsoluteMediaUrl(input.imageUrl);
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: buildCanonicalUrl(input.path),
    mainEntity: {
      "@type": "Person",
      name: input.name,
      jobTitle: input.jobTitle,
      description: input.description,
      url: buildCanonicalUrl(input.path),
      ...(resolvedImage ? { image: resolvedImage } : {}),
      ...(input.sameAs?.length ? { sameAs: input.sameAs } : {}),
      worksFor: {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "Veyomint",
      },
    },
  };
}

export function buildBlogPostingJsonLd(input: {
  headline: string;
  description: string;
  path: string;
  imageUrl?: string | null;
  authorName: string;
  publishedAt?: Date | string | null;
  updatedAt?: Date | string | null;
}) {
  const siteUrl = getSiteUrl();
  const resolvedImage =
    resolveAbsoluteMediaUrl(input.imageUrl) ?? buildCanonicalUrl("/og-image.png");
  const datePublished =
    input.publishedAt instanceof Date
      ? input.publishedAt.toISOString()
      : input.publishedAt ?? undefined;
  const dateModified =
    input.updatedAt instanceof Date
      ? input.updatedAt.toISOString()
      : input.updatedAt ?? datePublished;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: input.headline,
    description: input.description,
    url: buildCanonicalUrl(input.path),
    mainEntityOfPage: buildCanonicalUrl(input.path),
    image: [resolvedImage],
    author: {
      "@type": "Person",
      name: input.authorName,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Veyomint",
      logo: {
        "@type": "ImageObject",
        url: buildCanonicalUrl("/logo.png"),
      },
    },
    ...(datePublished ? { datePublished } : {}),
    ...(dateModified ? { dateModified } : {}),
  };
}

export function buildCourseJsonLd(input: {
  name: string;
  description: string;
  path: string;
  priceMinor: number;
  currency: string;
  instructorName?: string | null;
  imageUrl?: string | null;
}) {
  const siteUrl = getSiteUrl();
  const resolvedImage = resolveAbsoluteMediaUrl(input.imageUrl);
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: input.name,
    description: input.description,
    url: buildCanonicalUrl(input.path),
    ...(resolvedImage ? { image: resolvedImage } : {}),
    provider: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Veyomint Academy",
      sameAs: `${siteUrl}/academy`,
    },
    ...(input.instructorName
      ? {
          hasCourseInstance: {
            "@type": "CourseInstance",
            courseMode: "online",
            instructor: {
              "@type": "Person",
              name: input.instructorName,
            },
          },
        }
      : {}),
    offers: {
      "@type": "Offer",
      price: (input.priceMinor / 100).toFixed(2),
      priceCurrency: input.currency.toUpperCase(),
      availability: "https://schema.org/InStock",
      url: buildCanonicalUrl(input.path),
    },
  };
}

export function buildFaqPageJsonLd(
  faqs: Array<{ question: string; answer: string }>,
) {
  if (faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildJobPostingJsonLd(input: {
  title: string;
  description: string;
  path: string;
  employmentType: string;
  location: string;
  datePosted?: Date | string | null;
}) {
  const siteUrl = getSiteUrl();
  const posted =
    input.datePosted instanceof Date
      ? input.datePosted.toISOString()
      : input.datePosted ?? new Date().toISOString();

  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: input.title,
    description: input.description,
    datePosted: posted,
    employmentType: input.employmentType,
    hiringOrganization: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Veyomint",
      sameAs: `${siteUrl}/`,
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: input.location,
        addressCountry: "IN",
      },
    },
    url: buildCanonicalUrl(input.path),
  };
}
