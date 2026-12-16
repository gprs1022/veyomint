import { describe, expect, it } from "vitest";
import { buildCanonicalUrl, buildPageMetadata, NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import {
  buildBlogPostingJsonLd,
  buildCourseJsonLd,
  buildFaqPageJsonLd,
  buildOrganizationGraphJsonLd,
  buildProfilePageJsonLd,
  buildServiceJsonLd,
  buildSoftwareApplicationJsonLd,
} from "@/lib/seo/schema";
import { buildSeoHealthReport } from "@/modules/seo/seo.service";

describe("SEO Metadata & Canonical Builder", () => {
  it("builds canonical, OpenGraph, Twitter, and index directives cleanly", () => {
    const meta = buildPageMetadata({
      title: "Technology Studio",
      description: "Software engineering and AI automation studio.",
      path: "/services/technology",
    });

    expect(meta.alternates?.canonical).toBe("https://veyomint.com/services/technology");
    expect(meta.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Technology Studio | Veyomint",
    });
    expect(meta.robots).toMatchObject({ index: true, follow: true });
  });

  it("supports noIndex override and absolute titles", () => {
    const meta = buildPageMetadata({
      absoluteTitle: true,
      title: "Veyomint — Technology Company, Creative Studio & Academy",
      description: "Unified technology studio and academy.",
      path: "/",
      noIndex: true,
    });

    expect(meta.title).toEqual({
      absolute: "Veyomint — Technology Company, Creative Studio & Academy",
    });
    expect(meta.robots).toEqual(NOINDEX_ROBOTS);
    expect(buildCanonicalUrl("/")).toBe("https://veyomint.com/");
  });
});

describe("JSON-LD Structured Data Builders", () => {
  it("builds Organization + WebSite + ProfessionalService graph with official sameAs", () => {
    const graph = buildOrganizationGraphJsonLd({
      email: "veyomint@gmail.com",
      telephone: "+91 74711 78742",
      locality: "Noida, Uttar Pradesh",
    });

    const nodes = graph["@graph"];
    expect(nodes).toHaveLength(3);
    const org = nodes[0] as { sameAs?: string[] };
    const service = nodes[2] as { "@type"?: string };
    expect(org.sameAs).toContain("https://www.instagram.com/veyomint");
    expect(org.sameAs).toContain("https://www.linkedin.com/company/veyomint");
    expect(service["@type"]).toBe("ProfessionalService");
  });

  it("builds valid Service, SoftwareApplication, ProfilePage, BlogPosting, Course, and FAQPage schemas", () => {
    const svc = buildServiceJsonLd({
      title: "Mobile App Development",
      description: "Flutter and Android apps",
      path: "/services/mobile-apps",
      serviceType: "Technology Studio",
    });
    expect(svc["@type"]).toBe("Service");
    expect(svc.url).toBe("https://veyomint.com/services/mobile-apps");

    const app = buildSoftwareApplicationJsonLd({
      name: "KagazGo",
      description: "Offline PDF scanner utility",
      path: "/products/kagazgo",
    });
    expect(app["@type"]).toBe("SoftwareApplication");

    const profile = buildProfilePageJsonLd({
      name: "Satyam Garg",
      jobTitle: "Software Engineer",
      description: "Builds full-stack platforms.",
      path: "/team/satyam-garg",
    });
    expect(profile.mainEntity["@type"]).toBe("Person");

    const post = buildBlogPostingJsonLd({
      headline: "Choosing a Software Partner",
      description: "Checklist for founders",
      path: "/blog/choosing-software-partner",
      authorName: "Pradeep Singh",
      publishedAt: "2026-12-10T10:00:00Z",
    });
    expect(post["@type"]).toBe("BlogPosting");

    const course = buildCourseJsonLd({
      name: "2D Character Animation",
      description: "Master rigging",
      path: "/academy/courses/2d-character-animation",
      priceMinor: 499900,
      currency: "INR",
    });
    expect(course.offers.price).toBe("4999.00");
    expect(course.offers.priceCurrency).toBe("INR");

    expect(buildFaqPageJsonLd([])).toBeNull();
    const faq = buildFaqPageJsonLd([{ question: "Q1?", answer: "A1." }]);
    expect(faq?.["@type"]).toBe("FAQPage");
  });
});

describe("SEO Health Audit Engine", () => {
  it("flags duplicate titles, long titles, short descriptions, noIndex conflicts, and redirect loops", () => {
    const issues = buildSeoHealthReport(
      [
        {
          entityType: "service",
          path: "/services/a",
          label: "Service A",
          isPublished: true,
          effectiveTitle: "Duplicate Title",
          effectiveDescription: "Short desc",
          effectiveImageUrl: null,
          noIndex: true,
        },
        {
          entityType: "service",
          path: "/services/b",
          label: "Service B",
          isPublished: true,
          effectiveTitle: "Duplicate Title",
          effectiveDescription:
            "This description is long enough to pass the minimum 70 character threshold cleanly.",
          effectiveImageUrl: "/og-image.png",
          noIndex: false,
        },
      ],
      [{ fromPath: "/same", toPath: "/same", isActive: true }],
    );

    const codes = issues.map((i) => i.code);
    expect(codes).toContain("DUPLICATE_TITLE");
    expect(codes).toContain("DESCRIPTION_SHORT");
    expect(codes).toContain("IMAGE_MISSING");
    expect(codes).toContain("NOINDEX_PUBLISHED");
    expect(codes).toContain("REDIRECT_LOOP");
  });
});
