import { ACADEMY_VISUALS } from "@/modules/academy/academy.visuals";

export type AcademyCourseMarketing = {
  coverSrc: string;
  trackLabel: string;
  outcome: string;
  build: {
    title: string;
    description: string;
    illustrative: boolean;
  };
  audience: {
    forYou: string[];
    prerequisites: string[];
    software: string[];
  };
  toolIds: readonly string[];
  instructorNote: string;
  portfolioHref: string;
  faqs: { question: string; answer: string }[];
};

const MARKETING: Record<string, AcademyCourseMarketing> = {
  "2d-character-animation-fundamentals": {
    coverSrc: ACADEMY_VISUALS.course2dCover,
    trackLabel: "2D animation",
    outcome: "Take a character scene from storyboard through animation, compositing and sound.",
    build: {
      title: "Finished 2D character scene",
      description:
        "Storyboard beats, rigged character acting, lip-sync and a mixed sound pass you can publish or show in a reel. Example shots in marketing are illustrative unless labelled as a student deliverable.",
      illustrative: true,
    },
    audience: {
      forYou: [
        "Creators who want Hindi or English 2D storytelling workflows",
        "Beginners ready to practise Adobe Animate CC regularly",
      ],
      prerequisites: [
        "Comfortable using a computer and joining live online classes",
        "No prior animation experience required — curiosity and practice time help most",
      ],
      software: ["Adobe Animate CC", "After Effects (compositing lessons)", "Headphones and a drawing tablet recommended"],
    },
    toolIds: ["adobe-animate", "after-effects", "media-encoder", "audition"],
    instructorNote:
      "Taught by Sandeep Singh — he manages ToonAcharya and leads @ToonAcharya and @ScaryCrow-v8v productions.",
    portfolioHref: "/portfolio/toonacharya-creative-animation-showcase",
    faqs: [
      {
        question: "What is the live class schedule?",
        answer: "Mon, Wed, Fri · 8:00 PM IST, as listed on this page and at checkout.",
      },
      {
        question: "Do I get community access?",
        answer:
          "Yes — WhatsApp and Telegram community invites unlock in your dashboard after successful payment, per the published course inclusions.",
      },
    ],
  },
  "3d-blender-creator-studio": {
    coverSrc: ACADEMY_VISUALS.course3dCover,
    trackLabel: "3D animation · Blender",
    outcome: "Stage, animate, light and render a 3D character shot ready for YouTube or client review.",
    build: {
      title: "Lit 3D character shot",
      description:
        "A staged Blender scene with posed character animation, lighting and a rendered master. Marketing stills are illustrative examples of the pipeline you will practise.",
      illustrative: true,
    },
    audience: {
      forYou: [
        "Creators moving from 2D into 3D storytelling",
        "Beginners who can commit to weekly Blender practice",
      ],
      prerequisites: [
        "Basic computer literacy and willingness to learn Blender's interface",
        "No prior 3D experience required — follow along with live demonstrations",
      ],
      software: ["Blender (latest LTS recommended)", "Storage for project files and cache renders"],
    },
    toolIds: ["blender"],
    instructorNote:
      "Taught by Sandeep Singh (ToonAcharya) with live critique on staging, animation, and renders.",
    portfolioHref: "/portfolio/toonacharya-creative-animation-showcase",
    faqs: [
      {
        question: "What is the live class schedule?",
        answer: "Tue, Thu, Sat · 8:00 PM IST, as listed on this page and at checkout.",
      },
      {
        question: "Is this only for YouTube creators?",
        answer:
          "The pipeline is tuned for creator-quality output, but the staging, lighting and render skills apply to client and portfolio work too.",
      },
    ],
  },
};

export function getAcademyCourseMarketing(slug: string): AcademyCourseMarketing | null {
  return MARKETING[slug] ?? null;
}

export function getAcademyCourseCover(slug: string, fallbackThumbnail: string): string {
  return MARKETING[slug]?.coverSrc ?? fallbackThumbnail;
}

/** Canonical course thumbnail for UI + SEO (marketing art overrides DB `/banner.png`). */
export function resolveAcademyCourseThumbnail(
  slug: string,
  thumbnailUrl: string,
  ogImageUrl?: string | null,
): string {
  if (ogImageUrl?.trim()) return ogImageUrl.trim();
  return getAcademyCourseCover(slug, thumbnailUrl);
}