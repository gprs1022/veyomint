export type YoutubePackageId = "autodraft" | "basic" | "premium" | "pro";

const Y = "✓";
const N = "—";

export type YoutubePackage = {
  id: YoutubePackageId;
  name: string;
  planLabel: string;
  priceLabel: string;
  billingUnit: string;
  tagline: string;
  highlights: readonly string[];
  recommended: boolean;
  ctaLabel: string;
  contactService: string;
  /** @deprecated use recommended */
  popular: boolean;
};

export const YOUTUBE_PACKAGES: YoutubePackage[] = [
  {
    id: "autodraft",
    name: "AutoDraft",
    planLabel: "Complete Production",
    priceLabel: "₹25,000",
    billingUnit: "/ package",
    tagline: "Affordable AutoDraft-based production, from story to final video.",
    highlights: [
      "4 videos × 25 minutes (100 minutes total); story, script, voice-over, characters and backgrounds",
      "AutoDraft animation, editing, music, SFX, 4 thumbnails and intended 4K export*",
    ],
    recommended: false,
    popular: false,
    ctaLabel: "Request AutoDraft",
    contactService: "youtube-autodraft",
  },
  {
    id: "basic",
    name: "Basic",
    planLabel: "Animation Essentials",
    priceLabel: "₹39,999",
    billingUnit: "/ package",
    tagline: "You provide the story, voice and assets. We deliver the finished videos.",
    highlights: [
      "4 videos × 25 minutes; 4K UHD 2D animation, editing, music, SFX and 4 thumbnails",
      "Premium creative software access* and lifetime creator support",
    ],
    recommended: false,
    popular: false,
    ctaLabel: "Request Basic",
    contactService: "youtube-basic",
  },
  {
    id: "premium",
    name: "Premium",
    planLabel: "Complete Production",
    priceLabel: "₹99,999",
    billingUnit: "/ package",
    tagline: "From your idea to a complete YouTube-ready video.",
    highlights: [
      "6 videos × 25 minutes; complete story, script, voice-over, characters and backgrounds",
      "4K animation, editing, music, SFX and 6 thumbnails; premium software access* and lifetime support",
    ],
    recommended: true,
    popular: true,
    ctaLabel: "Request Premium",
    contactService: "youtube-premium",
  },
  {
    id: "pro",
    name: "Pro",
    planLabel: "YouTube Monetization Program",
    priceLabel: "₹1,50,000",
    billingUnit: "/ program",
    tagline: "We produce and manage your channel until the agreed monetization milestone.",
    highlights: [
      "25-minute 4K videos as required; complete production, channel management, SEO and monetization responsibility",
      "Premium Store, Academy training and certificate for one animator; premium software access* and lifetime support",
    ],
    recommended: false,
    popular: false,
    ctaLabel: "Discuss Pro program",
    contactService: "youtube-pro",
  },
];

export type ComparisonRow = { label: string; values: Record<YoutubePackageId, string> };

export type ComparisonSection = { title: string; rows: ComparisonRow[] };

export const PRODUCTION_COMPARISON: ComparisonSection = {
  title: "Video production",
  rows: [
    {
      label: "One-time package price",
      values: { autodraft: "₹25,000", basic: "₹39,999", premium: "₹99,999", pro: "₹1,50,000" },
    },
    {
      label: "Long-form videos",
      values: { autodraft: "4", basic: "4", premium: "6", pro: "As required" },
    },
    {
      label: "Video duration",
      values: { autodraft: "25 min", basic: "25 min", premium: "25 min", pro: "25 min" },
    },
    {
      label: "Total video runtime",
      values: { autodraft: "100 min", basic: "100 min", premium: "150 min", pro: "No fixed cap" },
    },
    {
      label: "4K UHD (3840 × 2160)",
      values: { autodraft: "4K export*", basic: Y, premium: Y, pro: Y },
    },
    {
      label: "2D character animation",
      values: { autodraft: "AutoDraft", basic: Y, premium: Y, pro: Y },
    },
    {
      label: "Lip sync",
      values: { autodraft: Y, basic: Y, premium: Y, pro: Y },
    },
    {
      label: "Original story writing",
      values: { autodraft: Y, basic: N, premium: Y, pro: Y },
    },
    {
      label: "Voice-over and narration",
      values: { autodraft: Y, basic: N, premium: Y, pro: Y },
    },
    {
      label: "Characters supplied by Veyomint",
      values: { autodraft: Y, basic: N, premium: Y, pro: Y },
    },
    {
      label: "Backgrounds supplied by Veyomint",
      values: { autodraft: Y, basic: N, premium: Y, pro: Y },
    },
    {
      label: "Thumbnail per video",
      values: { autodraft: Y, basic: Y, premium: Y, pro: Y },
    },
  ],
};

export const SOFTWARE_COMPARISON: ComparisonSection = {
  title: "Software and creator care",
  rows: [
    {
      label: "Premium creative software access*",
      values: { autodraft: N, basic: Y, premium: Y, pro: Y },
    },
    {
      label: "Adobe Animate*",
      values: { autodraft: N, basic: Y, premium: Y, pro: Y },
    },
    {
      label: "Lifetime technical support",
      values: { autodraft: N, basic: Y, premium: Y, pro: Y },
    },
    {
      label: "Lifetime YouTube guidance",
      values: { autodraft: N, basic: Y, premium: Y, pro: Y },
    },
    {
      label: "Animation workflow guidance",
      values: { autodraft: N, basic: Y, premium: Y, pro: Y },
    },
    {
      label: "Monetization issue guidance",
      values: { autodraft: N, basic: Y, premium: Y, pro: Y },
    },
  ],
};

export const STORE_ACADEMY_COMPARISON: ComparisonSection = {
  title: "Store and Academy",
  rows: [
    {
      label: "Premium Veyomint Store access*",
      values: { autodraft: N, basic: N, premium: N, pro: Y },
    },
    {
      label: "Academy course access (one animator)",
      values: { autodraft: N, basic: N, premium: N, pro: Y },
    },
    {
      label: "Course completion certificate",
      values: { autodraft: N, basic: N, premium: N, pro: Y },
    },
  ],
};

export const MONETIZATION_COMPARISON: ComparisonSection = {
  title: "Channel growth and monetization",
  rows: [
    {
      label: "Complete YouTube channel setup",
      values: { autodraft: N, basic: N, premium: N, pro: Y },
    },
    {
      label: "Channel management",
      values: { autodraft: N, basic: N, premium: N, pro: Y },
    },
    {
      label: "Monetization delivery responsibility",
      values: { autodraft: N, basic: N, premium: N, pro: Y },
    },
    {
      label: "Management duration",
      values: { autodraft: N, basic: N, premium: N, pro: "Until monetization" },
    },
  ],
};

export const PACKAGE_COMPARISON_SECTIONS: ComparisonSection[] = [
  PRODUCTION_COMPARISON,
  SOFTWARE_COMPARISON,
  STORE_ACADEMY_COMPARISON,
  MONETIZATION_COMPARISON,
];

/** Card summary rows (legacy export for tests). */
export const PACKAGE_COMPARISON_ROWS: ComparisonRow[] = PRODUCTION_COMPARISON.rows;

export const PRICING_POLICY_NOTES = [
  "Software access: Access and setup assistance are subject to the relevant providers’ licensing terms. Third-party software remains the property of its respective owners. No affiliation or lifetime software license is implied.",
  "Lifetime Creator Care: Ongoing technical, software and YouTube guidance is subject to fair use, service availability and platform policies. This does not include unlimited new videos, paid software subscriptions or continued channel management after the Pro milestone.",
  "Pro monetization: Veyomint handles production and channel management until the agreed monetization milestone, subject to the service agreement. Final monetization eligibility is determined by YouTube. Channel ownership and monetization revenue remain with the client.",
  "Packages are not sold via instant checkout on this site. After we align on scope, you receive a written quote and milestone invoice; taxes and totals appear on that invoice when applicable.",
  "*4K final export is the intended delivery specification; verify supported source quality and export workflow before promising native 4K.",
] as const;

export const YOUTUBE_PACKAGE_FAQS = [
  {
    q: "What is the AutoDraft plan?",
    a: "Four 25-minute videos with complete stories, voices, characters, backgrounds, AutoDraft-based animation, music, SFX, editing and thumbnails. 4K export is intended, subject to verified workflow capability.",
  },
  {
    q: "How long is each video?",
    a: "Every long-form video is 25 minutes. Basic, Premium and Pro are delivered in 4K UHD; AutoDraft export capability must be verified.",
  },
  {
    q: "What do I need to provide for Basic?",
    a: "Your approved story, script, voice-over, characters, backgrounds and asset usage permissions. We handle animation and post-production.",
  },
  {
    q: "What is different in Premium?",
    a: "Veyomint handles the entire creative production process, including story, script, voice-over, characters and backgrounds.",
  },
  {
    q: "How many videos are included in Pro?",
    a: "There is no predetermined video count. Veyomint determines how many videos are needed and continues production and channel management until the agreed monetization milestone under the service terms.",
  },
  {
    q: "Which plans include lifetime support?",
    a: "Basic, Premium and Pro include lifetime technical, software and YouTube guidance within the fair-use scope. AutoDraft support terms remain to be confirmed. Additional video production and paid subscriptions are excluded.",
  },
  {
    q: "Who owns the Pro channel?",
    a: "The client retains channel ownership and monetization revenue. Veyomint manages the agreed production and channel operations.",
  },
] as const;

/** Collapsible add-on grid on `/services/creative#pricing`. */
export const CREATIVE_ALACARTE_SECTION = {
  eyebrow: "Add-on services",
  title: "Individual add-on starting prices",
  description:
    "Indicative pricing for animation, assets, voice, and scripts outside YouTube creator packages.",
} as const;

export const CREATIVE_ADDON_RATES = [
  { name: "2D scene staging", price: "From ₹1,500 / min", note: "Lip-sync staging when you supply characters & backgrounds." },
  { name: "Full 2D character animation", price: "From ₹3,500 / min", note: "Acting, camera, 24 FPS export." },
  { name: "Custom backgrounds (4K PSD)", price: "From ₹699 / scene", note: "Layered Photoshop scenes for parallax." },
  { name: "Horror / story thumbnails", price: "From ₹499 / design", note: "CTR-focused compositions for Hindi channels." },
  { name: "Voice-over production", price: "From ₹199 / min", note: "Studio Hindi or regional narration." },
  { name: "Story script writing", price: "From ₹1,499 / script", note: "Hook-first beats and dialogue cues." },
] as const;

export const CREATIVE_STUDIO_FAQS = [
  {
    q: "What do you need from me before animation starts?",
    a: "A creative brief, reference links, voice preferences, and milestone deposit. We confirm script or board approval before full production.",
  },
  {
    q: "Who owns the video and source files?",
    a: "Usage rights and deliverables are defined in your statement of work after payments clear. Project source files may be scoped as add-ons.",
  },
  {
    q: "What formats do you deliver?",
    a: "YouTube-ready 16:9 masters (1080p or 4K per package). Additional aspect ratios are quoted when scoped.",
  },
  {
    q: "Do you guarantee YouTube approval or monetization?",
    a: "No. We follow platform-safe practices, but YouTube controls approvals, monetization, and enforcement.",
  },
] as const;

export function contactHrefForPackage(contactService: string) {
  const params = new URLSearchParams({ studio: "creative", service: contactService });
  return `/contact?${params.toString()}`;
}