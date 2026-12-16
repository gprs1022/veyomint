import { describe, expect, it } from "vitest";
import { extractYouTubeVideoId, toSafeAssetUrl, toSafeExternalUrl } from "@/lib/url";
import { caseStudySchema, getNameInitials } from "@/modules/cms/cms.types";
import { upsertTeamMemberSchema } from "@/modules/admin/admin.schema";

describe("Creative Studio & Team Profile utilities and schemas", () => {
  it("sanitizes asset URLs, external URLs, and extracts strict 11-char YouTube IDs", () => {
    expect(toSafeAssetUrl("/team/sandeep-profile.jpg")).toBe("/team/sandeep-profile.jpg");
    expect(toSafeAssetUrl("/api/media/satyam.webp")).toBe("/api/media/satyam.webp");
    expect(toSafeAssetUrl("//evil.example.com/x.png")).toBeNull();
    expect(toSafeAssetUrl("javascript:alert(1)")).toBeNull();
    expect(toSafeExternalUrl("https://www.linkedin.com/in/satyamgarg13/")).toBe(
      "https://www.linkedin.com/in/satyamgarg13/",
    );
    expect(toSafeExternalUrl("javascript:alert(1)")).toBeNull();

    expect(extractYouTubeVideoId("YfWSIVbwI0M")).toBe("YfWSIVbwI0M");
    expect(extractYouTubeVideoId("https://www.youtube.com/watch?v=tS38Fz0OXXo")).toBe(
      "tS38Fz0OXXo",
    );
    expect(extractYouTubeVideoId("https://youtu.be/DFtDGKD61lM")).toBe("DFtDGKD61lM");
    expect(extractYouTubeVideoId("https://evil.example.com/embed/not-youtube")).toBeNull();
  });

  it("computes initials cleanly and parses Creative Studio caseStudy metadata", () => {
    expect(getNameInitials("Sandeep Singh")).toBe("SS");
    expect(getNameInitials("Satyam Garg")).toBe("SG");
    expect(getNameInitials("Veyomint")).toBe("VE");

    const parsed = caseStudySchema.parse({
      creativeDiscipline: "Horror & Suspense",
      frameRate: "24 fps",
      durationLabel: "34:07",
      youtubeEmbedId: "YfWSIVbwI0M",
      galleryImages: [{ url: "/creative/projects/scary-kaala-chakra.png", caption: "Key frame" }],
    });
    expect(parsed.creativeDiscipline).toBe("Horror & Suspense");
    expect(parsed.youtubeEmbedId).toBe("YfWSIVbwI0M");
  });

  it("validates structured Team & Engineering profiles without raw JSON mistakes", () => {
    const valid = upsertTeamMemberSchema.parse({
      slug: "satyam-garg",
      name: "Satyam Garg",
      role: "Frontend Engineer",
      department: "Engineering",
      specialization: "React & TypeScript",
      location: "Indore, India",
      bio: "Building responsive production web interfaces at Veyomint.",
      avatarUrl: "/api/media/satyam-garg.webp",
      capabilities: ["React", "TypeScript", "Next.js"],
      socialLinks: [{ label: "LinkedIn", url: "https://www.linkedin.com/in/satyamgarg13/" }],
      experience: [
        {
          company: "Veyomint",
          role: "Frontend Engineer",
          period: "2026 – Present",
          highlights: ["Shipped accessible components"],
        },
      ],
      achievements: [{ title: "UI System", metric: "100% Lighthouse" }],
      sortOrder: 3,
      status: "PUBLISHED",
    });

    expect(valid.slug).toBe("satyam-garg");
    expect(valid.socialLinks[0]?.label).toBe("LinkedIn");
    expect(() =>
      upsertTeamMemberSchema.parse({
        slug: "bad",
        name: "Test User",
        role: "Engineer",
        department: "Engineering",
        bio: "Long enough biography string.",
        socialLinks: [{ label: "LinkedIn", url: "javascript:alert(1)" }],
      }),
    ).toThrow();
  });
});
