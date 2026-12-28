import { describe, expect, it } from "vitest";
import { resolvePackageFromServiceSlug } from "@/modules/creative/creative-enquiry.package-prefill";
import {
  buildSubmissionPayload,
  validateStep2,
  validateStep3,
} from "@/modules/creative/creative-enquiry.schema";
import { pickBriefForProject } from "@/modules/creative/creative-enquiry.fields";
import { shouldUseCreativeEnquiryWizard } from "@/modules/creative/creative-contact-route";
import { createInquirySchema } from "@/modules/cms/inquiries.schema";

describe("creative enquiry", () => {
  it("resolves youtube package from service slug", () => {
    const p = resolvePackageFromServiceSlug("youtube-premium");
    expect(p?.packageId).toBe("premium");
    expect(p?.name).toBe("Premium");
  });

  it("story writing payload omits animation technique", () => {
    const payload = buildSubmissionPayload({
      projectType: "story_writing_only",
      brief: {
        genre: "indian_folklore",
        language: "hindi",
        targetAudience: "Families",
        ideaStatus: "Outline ready",
        targetRuntimeOrWords: "10 min",
        storyCount: "1",
        budgetMode: "per_story",
        budgetRate: "5000",
      },
      name: "Test User",
      email: "test@example.com",
      phone: "",
      preferredContact: "email",
      companyOrChannel: "",
      additionalNotes: "",
      sourcePath: "/contact",
    });
    expect(payload.inquiryType).toBe("animation");
    expect(payload.message).toContain("Story Writing Only");
    expect(payload.message).not.toContain("Technique");
    expect(payload.metadata?.creativeProjectType).toBe("story_writing_only");
  });

  it("full production includes deliverables in message", () => {
    const payload = buildSubmissionPayload({
      projectType: "full_animation_production",
      brief: {
        technique: "2d_character",
        projectPurpose: "youtube_narrative",
        genre: "horror_suspense",
        videoCount: "4",
        runtimePerVideo: "25 min",
        platform: "YouTube",
        deadline: "2–3 months",
        deliverables: ["animation_lipsync", "voice_over"],
        budgetMode: "help_estimate",
      },
      name: "Producer",
      email: "p@example.com",
      phone: "+91 99999 99999",
      preferredContact: "whatsapp",
      companyOrChannel: "@channel",
      additionalNotes: "",
      sourcePath: "/services/creative",
      serviceSlug: "youtube-premium",
      youtubePackageId: "premium",
    });
    expect(payload.budgetTier).toBe("package:youtube-premium");
    expect(payload.message).toContain("Animation & Lip-Sync");
    expect(payload.metadata?.youtubePackageId).toBe("premium");
  });

  it("switching project type drops irrelevant brief keys in payload", () => {
    const brief = pickBriefForProject("voice_over_only", {
      technique: "2d_character",
      language: "hindi",
      deliveryDate: "March",
      budgetMode: "total_project",
      budgetAmount: "15000",
    });
    expect(brief.technique).toBeUndefined();
    expect(brief.language).toBe("hindi");
  });

  it("validateStep3 requires preferred contact channel", () => {
    expect(validateStep3({ name: "A", email: "", phone: "", preferredContact: "email" }).email).toBeTruthy();
    expect(
      validateStep3({ name: "Ab User", email: "a@b.com", phone: "", preferredContact: "email" }),
    ).toEqual({});
  });

  it("validateStep2 flags missing deliverables on full production", () => {
    const errs = validateStep2("full_animation_production", {
      technique: "2d_character",
      projectPurpose: "youtube_narrative",
      genre: "comedy",
      videoCount: "1",
      runtimePerVideo: "5 min",
      platform: "YouTube",
      deadline: "1 month",
      deliverables: [],
      budgetMode: "help_estimate",
    });
    expect(errs.deliverables).toBeTruthy();
  });

  it("contact route guardrails", () => {
    expect(shouldUseCreativeEnquiryWizard({ studio: "creative" })).toBe(true);
    expect(shouldUseCreativeEnquiryWizard({ studio: "creative", inquiryType: "hire" })).toBe(false);
    expect(shouldUseCreativeEnquiryWizard({ studio: "technology" })).toBe(false);
  });
});

describe("inquiry metadata extension", () => {
  it("accepts creativeBrief on inquiry metadata", () => {
    const parsed = createInquirySchema.parse({
      name: "Rohan",
      email: "rohan@example.com",
      inquiryType: "animation",
      message: "Animation studio brief with enough characters for validation.",
      metadata: {
        studio: "creative",
        creativeProjectType: "animation_only",
        preferredContact: "email",
        creativeBrief: { runtimePerVideo: "10 min" },
      },
    });
    expect(parsed.metadata?.creativeProjectType).toBe("animation_only");
  });
});