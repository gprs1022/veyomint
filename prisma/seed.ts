import {
  AcademyStatus,
  CapabilityStatus,
  CustomerRole,
  PlatformCapability,
  Prisma,
  PrismaClient,
  PublishStatus,
  SessionPlatform,
  SessionStatus,
  StudioType,
  SubscriptionStatus,
  UserRole,
} from "@prisma/client";
import { SANDEEP_SUPER_ADMIN_EMAIL } from "../src/lib/admin-alert-emails";
import { VEYOMINT_CONTACT_EMAIL } from "../src/lib/contact-email";
import { seedStoreSamples } from "./seed-store-samples";
import { hashPassword } from "../src/lib/crypto";

const prisma = new PrismaClient();

async function seedSuperAdminRoster(adminPasswordHash: string) {
  const primary = (process.env.SEED_ADMIN_EMAIL ?? "admin@veyomint.com").toLowerCase();
  const roster: { email: string; name: string }[] = [
    { email: VEYOMINT_CONTACT_EMAIL.toLowerCase(), name: "Veyomint Studio" },
    { email: SANDEEP_SUPER_ADMIN_EMAIL.toLowerCase(), name: "Sandeep Singh" },
  ];

  for (const account of roster) {
    if (account.email === primary) {
      await prisma.user.updateMany({
        where: { email: account.email },
        data: {
          role: UserRole.SUPER_ADMIN,
          isActive: true,
          emailVerifiedAt: new Date(),
        },
      });
      continue;
    }
    await prisma.user.upsert({
      where: { email: account.email },
      update: {
        role: UserRole.SUPER_ADMIN,
        isActive: true,
        emailVerifiedAt: new Date(),
      },
      create: {
        email: account.email,
        name: account.name,
        emailVerifiedAt: new Date(),
        passwordHash: adminPasswordHash,
        role: UserRole.SUPER_ADMIN,
        isActive: true,
      },
    });
  }
}

async function seedAdminUser() {
  const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? "admin@veyomint.com").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMeImmediately!2026";
  const passwordHash = await hashPassword(adminPassword);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: "Pradeep Singh",
      role: UserRole.SUPER_ADMIN,
      customerRole: null,
      isActive: true,
      emailVerifiedAt: new Date(),
      passwordHash,
    },
    create: {
      name: "Pradeep Singh",
      email: adminEmail,
      emailVerifiedAt: new Date(),
      passwordHash,
      role: UserRole.SUPER_ADMIN,
      isActive: true,
    },
  });

  await seedSuperAdminRoster(passwordHash);
}

/** Vercel-safe capability sync (no imports from `src/`). */
async function syncSeedUserCapabilities(
  tx: Prisma.TransactionClient,
  userId: string,
  customerRole: CustomerRole,
) {
  const now = new Date();
  await tx.userCapability.upsert({
    where: {
      userId_capability: { userId, capability: PlatformCapability.BUYER },
    },
    create: {
      userId,
      capability: PlatformCapability.BUYER,
      status: CapabilityStatus.ACTIVE,
      activatedAt: now,
    },
    update: { status: CapabilityStatus.ACTIVE, activatedAt: now },
  });
  const wantsStudent =
    customerRole === CustomerRole.STUDENT || customerRole === CustomerRole.BOTH;
  if (wantsStudent) {
    await tx.userCapability.upsert({
      where: {
        userId_capability: { userId, capability: PlatformCapability.STUDENT },
      },
      create: {
        userId,
        capability: PlatformCapability.STUDENT,
        status: CapabilityStatus.ACTIVE,
        activatedAt: now,
      },
      update: { status: CapabilityStatus.ACTIVE, activatedAt: now },
    });
  }
}

/** Local/staging QA logins — upserted on every seed (see docs/15-LOCAL-DEV-ROLE-CREDENTIALS.md). */
async function seedDevRoleUsers() {
  if (process.env.VERCEL_ENV === "production") {
    console.log("[seed] Skipping QA role accounts on Vercel production (set SEED_DEV_ROLE_USERS=1 to override).");
    if (process.env.SEED_DEV_ROLE_USERS !== "1") {
      return;
    }
  }

  const academy = await prisma.academy.findUnique({
    where: { slug: "veyomint" },
    select: { id: true },
  });
  if (!academy) {
    return;
  }

  const devPassword = process.env.SEED_DEV_PASSWORD ?? "LocalDevOnly!2026";
  const devPasswordHash = await hashPassword(devPassword);

  const accounts: {
    email: string;
    name: string;
    role: UserRole;
    customerRole: CustomerRole | null;
    staffAcademyId: string | null;
  }[] = [
    {
      email: (process.env.SEED_ACADEMY_ADMIN_EMAIL ?? "academy-admin@veyomint.local").toLowerCase(),
      name: "QA Academy Admin",
      role: UserRole.ACADEMY_ADMIN,
      customerRole: null,
      staffAcademyId: academy.id,
    },
    {
      email: (process.env.SEED_USER_BUYER_EMAIL ?? "buyer@veyomint.local").toLowerCase(),
      name: "QA Store Buyer",
      role: UserRole.USER,
      customerRole: CustomerRole.BUYER,
      staffAcademyId: null,
    },
    {
      email: (process.env.SEED_USER_STUDENT_EMAIL ?? "student@veyomint.local").toLowerCase(),
      name: "QA Academy Student",
      role: UserRole.USER,
      customerRole: CustomerRole.STUDENT,
      staffAcademyId: null,
    },
    {
      email: (process.env.SEED_USER_BOTH_EMAIL ?? "both@veyomint.local").toLowerCase(),
      name: "QA Store & Academy",
      role: UserRole.USER,
      customerRole: CustomerRole.BOTH,
      staffAcademyId: null,
    },
  ];

  for (const account of accounts) {
    const user = await prisma.user.upsert({
      where: { email: account.email },
      update: {
        name: account.name,
        role: account.role,
        customerRole: account.customerRole,
        staffAcademyId: account.staffAcademyId,
        passwordHash: devPasswordHash,
        isActive: true,
        emailVerifiedAt: new Date(),
        academyId: null,
      },
      create: {
        email: account.email,
        name: account.name,
        role: account.role,
        customerRole: account.customerRole,
        staffAcademyId: account.staffAcademyId,
        passwordHash: devPasswordHash,
        isActive: true,
        emailVerifiedAt: new Date(),
      },
      select: { id: true, customerRole: true },
    });
    const interest = account.customerRole ?? CustomerRole.BUYER;
    await prisma.$transaction(async (tx) => {
      await syncSeedUserCapabilities(tx, user.id, interest);
    });
  }

  const superEmail = (process.env.SEED_ADMIN_EMAIL ?? "admin@veyomint.com").toLowerCase();
  await prisma.user.updateMany({
    where: { email: superEmail, role: UserRole.SUPER_ADMIN, staffAcademyId: null },
    data: { staffAcademyId: academy.id },
  });

  console.log("\n[seed] Role-wise dev credentials → docs/15-LOCAL-DEV-ROLE-CREDENTIALS.md");
  console.log(`  SUPER_ADMIN     ${superEmail}  (password: SEED_ADMIN_PASSWORD)`);
  for (const account of accounts) {
    const interest =
      account.customerRole === null ? "" : `, interest ${account.customerRole}`;
    console.log(`  ${account.role.padEnd(14)} ${account.email}${interest}  (password: SEED_DEV_PASSWORD)`);
  }
}

async function seedSiteSettings() {
  await prisma.siteSetting.upsert({
    where: { key: "brand" },
    update: {},
    create: {
      key: "brand",
      value: {
        name: "Veyomint",
        domain: "https://veyomint.com",
        positioning: "Technology Company & Creator Studio",
        tagline: "Technology × Creativity × Growth",
        supportingLine: "From Idea to Impact",
        story: "Idea -> Product -> Story -> Growth",
        founder: {
          name: "Pradeep Singh",
          handle: "gprspradeep",
          title: "Founder, Software Engineer & Creative Director",
          portfolioUrl: "https://gprspradeep.netlify.app",
        },
        socials: {
          instagram: "https://www.instagram.com/veyomint",
          linkedin: "https://www.linkedin.com/company/veyomint",
          youtubeCreative: "https://www.youtube.com/@ToonAcharya",
          youtubeTech: "https://www.youtube.com/channel/UC5hKj1j7CC6n9o6O9BVeGZw",
          founderPortfolio: "https://gprspradeep.netlify.app",
        },
      },
    },
  });

  await prisma.siteSetting.upsert({
    where: { key: "contact" },
    update: {
      value: {
        businessEmail: VEYOMINT_CONTACT_EMAIL,
        whatsappNumberInternational: "917471178742",
        whatsappDisplayNumber: "+91 74711 78742",
      },
    },
    create: {
      key: "contact",
      value: {
        businessEmail: VEYOMINT_CONTACT_EMAIL,
        whatsappNumberInternational: "917471178742",
        whatsappDisplayNumber: "+91 74711 78742",
      },
    },
  });

  await prisma.siteSetting.upsert({
    where: { key: "marketing_trust" },
    update: {},
    create: {
      key: "marketing_trust",
      value: { clientLogos: [], metrics: [], testimonials: [] },
    },
  });

  await prisma.siteSetting.upsert({
    where: { key: "creative_showcase" },
    update: {},
    create: {
      key: "creative_showcase",
      value: {
        heroHeadline: "From Concept & Character Rigging to Retention-Ready 2D Films",
        heroSummary:
          "Veyomint Creative Studio combines custom character design, rigged Adobe Animate CC pipelines, expressive Hindi/English lip-sync, and atmospheric compositing for studios, YouTube creators, and digital brands.",
        metrics: [
          {
            label: "Verified Channel Reach",
            value: "507K+",
            detail: "Across @ScaryCrow-v8v and @ToonAcharya releases",
          },
          {
            label: "Studio Frame Standard",
            value: "24 FPS",
            detail: "Hand-crafted keyframes & rigged puppet animation",
          },
          {
            label: "Character Model Sheets",
            value: "15+",
            detail: "Multi-angle turnarounds & reusable expression rigs",
          },
          {
            label: "Flagship Productions",
            value: "5 Series",
            detail: "Horror suspense, folklore, moral drama & devotional",
          },
        ],
        pipelineSteps: [
          {
            step: "01",
            title: "Concept & Narrative Script",
            description:
              "Pacing beat-sheets, dialogue rhythm, and retention hooks structured for long-form YouTube or brand launch storytelling.",
            deliverable: "Script & Beat Breakdown",
          },
          {
            step: "02",
            title: "Rough Sketch & Storyboard",
            description:
              "Camera framing, silhouette contrast, and atmospheric staging blocked before locking production animation.",
            deliverable: "Visual Storyboard",
          },
          {
            step: "03",
            title: "Character Design & Model Sheets",
            description:
              "Original stylized archetypes, costume motifs, expression charts, and multi-pose reference sheets.",
            deliverable: "Production Model Sheets",
          },
          {
            step: "04",
            title: "Symbol Rigging & Props",
            description:
              "Clean modular Adobe Animate CC nested symbols, hand-pose swaps, and eye/mouth phoneme libraries.",
            deliverable: "Reusable Animate Rigs",
          },
          {
            step: "05",
            title: "24 FPS Animation & Lip-Sync",
            description:
              "Fluid acting, walk/run cycles, weather effects, and frame-accurate Hindi/English vocal lip synchronization.",
            deliverable: "Animated Scene Renders",
          },
          {
            step: "06",
            title: "Lighting, Audio & Final Master",
            description:
              "Atmospheric compositing, spatial horror/drama SFX, color grading, and 16:9 + 9:16 deliverables.",
            deliverable: "Publish-Ready Master",
          },
        ],
        characterVault: [
          {
            name: "Tantrik Archetype",
            category: "Horror & Modern",
            imageUrl: "/creative/characters/char-tantrik.png",
            notes: "Lead occult antagonist rig for Kaala Chakra & Chalawa episodes.",
          },
          {
            name: "Field Reporter",
            category: "Horror & Modern",
            imageUrl: "/creative/characters/char-reporter.png",
            notes: "Investigative narrator character built for urban mystery arcs.",
          },
          {
            name: "Police Inspector",
            category: "Horror & Modern",
            imageUrl: "/creative/characters/char-inspector.png",
            notes: "Uniformed authority model sheet with assertive dialogue poses.",
          },
          {
            name: "Sadhu 4-Pose Turnaround",
            category: "Mythological",
            imageUrl: "/creative/characters/char-sadhu-4pose.png",
            notes: "Four-angle ascetic turnaround for Vidhi Ka Vidhan.",
          },
          {
            name: "Royal Narrator",
            category: "Mythological",
            imageUrl: "/creative/characters/char-narrator.png",
            notes: "Dignified classical storyteller character study.",
          },
          {
            name: "Spiritual Youth",
            category: "Mythological",
            imageUrl: "/creative/characters/char-spiritual-youth.jpg",
            notes: "Devotional Shorts character sheet from Premanand Ji series.",
          },
          {
            name: "Village Kisan",
            category: "Traditional",
            imageUrl: "/creative/characters/char-kisan.png",
            notes: "Grounded rural farmer protagonist for RahasyaMayi Lakadhara.",
          },
          {
            name: "Village Mukhiya",
            category: "Traditional",
            imageUrl: "/creative/characters/char-mukhiya.png",
            notes: "Elderly panchayat head character study with expressive brows.",
          },
          {
            name: "Purple Turban Elder",
            category: "Folk",
            imageUrl: "/creative/characters/char-purple-turban.png",
            notes: "Folklore merchant & courtier design with regional attire.",
          },
          {
            name: "Villager Pose Sheet",
            category: "Folk",
            imageUrl: "/creative/characters/char-villager-poses.png",
            notes: "Multi-action body language sheet for secondary cast.",
          },
          {
            name: "Madhav Character Study",
            category: "Folk",
            imageUrl: "/creative/characters/char-madhav.png",
            notes: "Expressive village youth archetype with warm palette.",
          },
          {
            name: "Saree Heroine Rig",
            category: "Female",
            imageUrl: "/creative/characters/char-heroine-saree.png",
            notes: "Lead female costume rig designed for family drama episodes.",
          },
          {
            name: "Maroon Sari Character",
            category: "Female",
            imageUrl: "/creative/characters/char-maroon-sari.png",
            notes: "Emotional storytelling rig with nuanced facial phonemes.",
          },
          {
            name: "Green Salwar Character",
            category: "Female",
            imageUrl: "/creative/characters/char-green-salwar.png",
            notes: "Contemporary supporting cast model sheet.",
          },
          {
            name: "Hand Swaps & Run Cycle",
            category: "Experimental",
            imageUrl: "/creative/characters/char-run-cycle.png",
            notes: "Dedicated action locomotion study paired with modular hand swaps.",
          },
        ],
      },
    },
  });
}

async function seedServices() {
  const services = [
    {
      slug: "mobile-app-development",
      studio: StudioType.TECHNOLOGY,
      title: "Mobile App Development",
      shortDesc:
        "Native and cross-platform Flutter and Android applications engineered for fluid performance.",
      fullDesc:
        "We design and build dependable mobile apps for Android and iOS using Flutter and native Kotlin. From offline SQLite resilience to push notifications and clean API integrations, every build ships store-ready.",
      targetAudience: "Founders building an MVP and businesses expanding to mobile.",
      typicalProblem: "Sluggish, hard-to-maintain apps or inconsistent experiences across OEM devices.",
      deliverables: [
        "Cross-platform Flutter or native Android codebase",
        "Secure authentication and predictable state management",
        "REST API and local offline storage integration",
        "Store-ready release builds (APK/AAB/IPA) with documentation",
      ],
      toolsAndTech: ["Flutter", "Dart", "Android / Kotlin", "PostgreSQL", "SQLite", "REST APIs"],
      iconName: "Smartphone",
      badge: "Core Studio",
      sortOrder: 1,
    },
    {
      slug: "websites-and-web-apps",
      studio: StudioType.TECHNOLOGY,
      title: "Websites & Web Applications",
      shortDesc:
        "Full-stack Next.js and PostgreSQL web platforms engineered for speed, SEO, and conversion.",
      fullDesc:
        "We engineer modern web applications, SaaS portals, and high-converting company platforms with Next.js App Router, strict TypeScript, and PostgreSQL.",
      targetAudience: "Businesses launching a digital brand or replacing legacy static websites.",
      typicalProblem: "Slow, unmaintainable sites with zero backend persistence or clear lead capture.",
      deliverables: [
        "Production Next.js + TypeScript + PostgreSQL application",
        "Mobile-first accessible UI tested from 360px to desktop",
        "Technical SEO metadata, Open Graph cards, and sitemaps",
        "Automated deployment pipeline and contact workflows",
      ],
      toolsAndTech: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Tailwind CSS"],
      iconName: "Globe",
      badge: null,
      sortOrder: 2,
    },
    {
      slug: "custom-software",
      studio: StudioType.TECHNOLOGY,
      title: "Custom Software & Internal Tools",
      shortDesc:
        "Role-based admin portals, workflow automation, and custom business utilities.",
      fullDesc:
        "We build bespoke administrative portals, payment-integrated student/client platforms, and backend APIs designed specifically around your operational workflows.",
      targetAudience: "Growing teams replacing manual spreadsheets and disconnected tools.",
      typicalProblem: "Manual data entry, fragmented workflows, and lack of operational visibility.",
      deliverables: [
        "Role-based admin dashboard and audit logs",
        "Normalized PostgreSQL schema and validated APIs",
        "Third-party webhook and payment integrations",
      ],
      toolsAndTech: ["Next.js", "Node.js", "PostgreSQL", "Zod", "Docker"],
      iconName: "Cpu",
      badge: null,
      sortOrder: 3,
    },
    {
      slug: "ui-ux-product-design",
      studio: StudioType.TECHNOLOGY,
      title: "UI/UX & Product Design",
      shortDesc:
        "User journey mapping, wireframing, interactive prototypes, and accessible design systems.",
      fullDesc:
        "Great software starts with clarity. We design intuitive user flows, Figma prototypes, and WCAG-compliant design tokens that translate cleanly into code.",
      targetAudience: "Startups planning a new product or refreshing existing apps.",
      typicalProblem: "Confusing navigation, high drop-off, and inconsistent visual execution.",
      deliverables: [
        "Interactive Figma prototypes and user flow specs",
        "Accessible design token system and component guidelines",
        "Developer-ready responsive screen kits",
      ],
      toolsAndTech: ["Figma", "Design Systems", "WCAG Accessibility"],
      iconName: "Layout",
      badge: null,
      sortOrder: 4,
    },
    {
      slug: "practical-ai-automation",
      studio: StudioType.TECHNOLOGY,
      title: "Practical AI & Automation",
      shortDesc:
        "LLM integrations, intelligent search, and practical business process automation.",
      fullDesc:
        "We integrate reliable AI workflows where they create measurable leverage—automated document pipelines, inquiry routing, and structured LLM tooling.",
      targetAudience: "Teams looking to automate repetitive workflows safely.",
      typicalProblem: "Manual operational bottlenecks and unreliable ad-hoc AI scripts.",
      deliverables: [
        "Structured LLM API integration with schema validation",
        "Background webhook and retry pipelines",
        "Usage guardrails and fallback handling",
      ],
      toolsAndTech: ["Gemini API", "OpenAI API", "TypeScript", "PostgreSQL"],
      iconName: "Sparkles",
      badge: null,
      sortOrder: 5,
    },
    {
      slug: "maintenance-and-improvements",
      studio: StudioType.TECHNOLOGY,
      title: "Maintenance & Code Improvements",
      shortDesc:
        "Code refactoring, performance audits, SDK upgrades, and technical debt cleanup.",
      fullDesc:
        "We audit messy codebases, resolve critical bugs, upgrade frameworks, and establish strict TypeScript, linting, and database hygiene.",
      targetAudience: "Teams with existing apps needing stability, speed, or refactoring.",
      typicalProblem: "Accumulated tech debt, broken dependencies, and regression-prone code.",
      deliverables: [
        "Codebase health, security, and performance audit",
        "Framework and dependency migrations",
        "Automated test coverage for critical user journeys",
      ],
      toolsAndTech: ["TypeScript", "Vitest", "Playwright", "CI/CD"],
      iconName: "Wrench",
      badge: null,
      sortOrder: 6,
    },
    {
      slug: "2d-animation",
      studio: StudioType.CREATIVE,
      title: "2D Animation & Storytelling",
      shortDesc:
        "Character-driven 2D animation, narrative shorts, and expressive motion storytelling.",
      fullDesc:
        "We craft engaging 2D character animations, narrative episodes, and visual stories with crisp timing, custom rigging, and synchronized sound design.",
      targetAudience: "Creators, brands, and educational channels building loyal audiences.",
      typicalProblem: "Static visuals failing to hold viewer retention in competitive feeds.",
      deliverables: [
        "Storyboards and character turnaround sheets",
        "1080p/4K animated scenes with sound design",
        "Multi-ratio exports for YouTube, Shorts, and Reels",
      ],
      toolsAndTech: ["Adobe Animate", "After Effects", "Photoshop", "Illustrator"],
      iconName: "Film",
      badge: "Creator Studio",
      sortOrder: 7,
    },
    {
      slug: "3d-animation",
      studio: StudioType.CREATIVE,
      title: "3D Animation & Modeling",
      shortDesc:
        "Stylized 3D character staging, environments, and product animation in Blender.",
      fullDesc:
        "We produce 3D character animations, custom Blender scenes, and tactile visual product showcases built for cinematic clarity.",
      targetAudience: "Brands and creators seeking standout 3D storytelling.",
      typicalProblem: "Generic templates that fail to differentiate a product or channel.",
      deliverables: [
        "Custom 3D models, rigs, and environment staging",
        "Lit and composited 3D animation sequences",
        "Master video renders and project source assets",
      ],
      toolsAndTech: ["Blender", "After Effects", "Premiere Pro"],
      iconName: "Box",
      badge: null,
      sortOrder: 8,
    },
    {
      slug: "motion-graphics",
      studio: StudioType.CREATIVE,
      title: "Motion Graphics & Explainers",
      shortDesc:
        "Product demos, UI motion explainers, and high-retention launch videos.",
      fullDesc:
        "We translate complex software products into crisp animated explainers and launch trailers that drive conversions.",
      targetAudience: "SaaS founders, app makers, and digital product teams.",
      typicalProblem: "Prospects bouncing because they do not immediately understand the product.",
      deliverables: [
        "Script, storyboard, and style frames",
        "Animated UI and typography explainer video",
        "Social cutdowns for launches and ads",
      ],
      toolsAndTech: ["After Effects", "Figma", "Premiere Pro"],
      iconName: "Clapperboard",
      badge: null,
      sortOrder: 9,
    },
    {
      slug: "video-editing",
      studio: StudioType.CREATIVE,
      title: "Video Editing & Channel Production",
      shortDesc:
        "Retention-focused YouTube editing, Shorts/Reels pacing, and sound design.",
      fullDesc:
        "From long-form storytelling to punchy vertical shorts, we handle pacing, motion callouts, audio mixing, and thumbnail packaging.",
      targetAudience: "Creators, educators, and founders growing video channels.",
      typicalProblem: "Low average view duration caused by flat pacing and weak hooks.",
      deliverables: [
        "Edited long-form or vertical short masters",
        "Sound effects, music pacing, and color polish",
        "High-contrast clickable thumbnails",
      ],
      toolsAndTech: ["Premiere Pro", "After Effects", "Audition", "Photoshop"],
      iconName: "Video",
      badge: null,
      sortOrder: 10,
    },
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: { ...service, status: PublishStatus.PUBLISHED },
      create: { ...service, status: PublishStatus.PUBLISHED },
    });
  }
}

async function seedProducts() {
  const products = [
    {
      slug: "balloon-kingdom",
      name: "Balloon Kingdom: Pop & Learn",
      packageName: "com.gprstech.ballonpop",
      tagline: "Where Little Fingers Pop, Learn & Smile!",
      shortDescription:
        "Safe, COPPA-compliant educational balloon-popping game for toddlers and preschoolers — 100% offline, zero personal data collected.",
      description:
        "Balloon Kingdom is a sensory-friendly educational adventure designed for toddlers and preschoolers. Pop colorful balloons to learn ABCs, 123s, colors, and phonics completely offline, with gentle chimes and a puppy companion named Barnaby.",
      category: "game",
      productStatus: "live",
      platforms: ["android"],
      iconUrl: "/products/balloon-kingdom/icon.png",
      screenshots: [
        "/products/balloon-kingdom/screenshot-1.png",
        "/products/balloon-kingdom/screenshot-2.png",
        "/products/balloon-kingdom/screenshot-3.png",
        "/products/balloon-kingdom/screenshot-4.png",
      ],
      featureGraphic: "/products/balloon-kingdom/screenshot-2.png",
      playStoreUrl:
        "https://play.google.com/store/apps/details?id=com.gprstech.ballonpop",
      version: "1.0.0",
      features: [
        "100% Kid Safe — COPPA & Google Play Families compliant",
        "Zero personal data collection — nothing leaves the device",
        "100% Offline — works in Airplane Mode",
        "ABCs, Phonics, 123s, Colors & Shapes across 120+ levels",
        "Sensory & Calm Mode — no timers or game-over pressure",
        "Math-gated parental controls",
      ],
      privacyPolicy: {
        effectiveDate: "2026-09-11",
        lastReviewed: "2026-09-11",
        dataCollected: [],
        thirdParties: [],
        retentionPolicy:
          "All game progress is stored exclusively on-device using Android SharedPreferences. No data is transmitted to any server or cloud service.",
        deletionInstructions:
          "Open the app -> Parent Shield -> solve the math gate -> Reset Progress, or clear storage in Android Settings -> Apps -> Balloon Kingdom.",
        contactEmail: VEYOMINT_CONTACT_EMAIL,
        coppaCompliant: true,
        gdprCompliant: true,
      },
      faqs: [
        {
          question: "Is Balloon Kingdom safe for toddlers?",
          answer:
            "Yes. Built under Google Play Designed for Families and COPPA guidelines with zero personal data collection and math-gated external links.",
        },
        {
          question: "Does the game work offline?",
          answer: "Yes. All game content is bundled locally and works in Airplane Mode.",
        },
      ],
      supportEmail: VEYOMINT_CONTACT_EMAIL,
      sortOrder: 1,
    },
    {
      slug: "block-puzzle",
      name: "Block Puzzle: Grow Trees",
      packageName: "com.gprstech.blockpuzzle",
      tagline: "Small Moves. Big Fun. Clear Lines & Grow Your Garden!",
      shortDescription:
        "Relaxing wooden block puzzle game. Clear lines, earn seeds, and grow your dream garden 100% offline.",
      description:
        "Block Puzzle: Grow Trees pairs classic grid block-fitting mechanics with a calming garden progression system. Clear rows and columns to harvest Garden Seeds and bloom flowers and trees at your own pace with zero timers.",
      category: "game",
      productStatus: "live",
      platforms: ["android"],
      iconUrl: "/products/block-puzzle/icon.png",
      screenshots: [
        "/products/block-puzzle/screenshot-1.png",
        "/products/block-puzzle/screenshot-2.png",
        "/products/block-puzzle/screenshot-3.png",
        "/products/block-puzzle/screenshot-4.png",
      ],
      featureGraphic: "/products/block-puzzle/feature-graphic.png",
      playStoreUrl:
        "https://play.google.com/store/apps/details?id=com.gprstech.blockpuzzle",
      version: "1.0.0",
      features: [
        "Garden Bloom Mode — harvest seeds to grow flowers and trees",
        "No timers, zero pressure zen gameplay",
        "Combo multipliers for multi-line clears",
        "100% Offline playable",
      ],
      privacyPolicy: {
        effectiveDate: "2026-09-20",
        lastReviewed: "2026-09-27",
        dataCollected: [
          "Approximate device info, IP address, and advertising identifier collected by Google Mobile Ads (AdMob) to serve and measure ads",
          "Basic crash/diagnostics metadata collected by Google Play Services / AdMob",
        ],
        thirdParties: [
          {
            name: "Google Mobile Ads (AdMob)",
            purpose: "Banner and optional rewarded ads",
            privacyUrl: "https://policies.google.com/technologies/ads",
          },
          {
            name: "Google Play Services",
            purpose: "Optional achievements and core Android runtime services",
            privacyUrl: "https://policies.google.com/privacy",
          },
        ],
        retentionPolicy:
          "All scores and garden progress are stored locally on your device via Android SharedPreferences.",
        deletionInstructions:
          "Clear storage in Android Settings -> Apps -> Block Puzzle: Grow Trees -> Storage -> Clear Data.",
        contactEmail: VEYOMINT_CONTACT_EMAIL,
        coppaCompliant: false,
        gdprCompliant: false,
      },
      faqs: [
        {
          question: "Can I play Block Puzzle offline?",
          answer: "Yes, all puzzle grids and garden progression work completely offline.",
        },
      ],
      supportEmail: VEYOMINT_CONTACT_EMAIL,
      sortOrder: 2,
    },
    {
      slug: "road-rush",
      name: "Road Rush: Ride Delhi NCR",
      packageName: "com.gprstech.roadrush",
      tagline: "Explore • Race • Compete • Upgrade across Delhi, Noida & Gurugram!",
      shortDescription:
        "Highway racing game through iconic Delhi NCR landmarks with 20 challenges, rival duels, and endless traffic mode.",
      description:
        "Road Rush: Ride Delhi NCR puts you on high-speed highways across Delhi, Noida, and Gurugram. Conquer 20 challenge missions, race CPU rivals, or weave through endless expressway traffic while upgrading superbikes and supercars.",
      category: "game",
      productStatus: "live",
      platforms: ["android"],
      iconUrl: "/products/road-rush/icon.png",
      screenshots: [
        "/products/road-rush/screenshot-1.png",
        "/products/road-rush/screenshot-2.png",
        "/products/road-rush/screenshot-3.png",
        "/products/road-rush/screenshot-4.png",
        "/products/road-rush/screenshot-5.png",
      ],
      featureGraphic: "/products/road-rush/feature-graphic.png",
      playStoreUrl:
        "https://play.google.com/store/apps/details?id=com.gprstech.roadrush",
      version: "1.0.0",
      features: [
        "Iconic Delhi NCR landmarks and expressways",
        "3 modes: 20 Mission Challenges, CPU Duels, and Endless Highway",
        "Upgradeable superbikes and supercars",
        "100% Offline single-player modes",
      ],
      privacyPolicy: {
        effectiveDate: "2026-09-20",
        lastReviewed: "2026-09-27",
        dataCollected: [
          "Approximate device info, IP address, and advertising identifier collected by Google Mobile Ads (AdMob) to serve and measure ads",
          "Optional leaderboard/player identifier when signed in to Google Play Games Services",
        ],
        thirdParties: [
          {
            name: "Google Mobile Ads (AdMob)",
            purpose: "Banner and optional rewarded video ads",
            privacyUrl: "https://policies.google.com/technologies/ads",
          },
          {
            name: "Google Play Games Services",
            purpose: "Optional leaderboard achievements",
            privacyUrl: "https://policies.google.com/privacy",
          },
        ],
        retentionPolicy:
          "Garage unlocks and progress are stored locally on your device.",
        deletionInstructions:
          "Clear storage in Android Settings -> Apps -> Road Rush: Ride Delhi NCR -> Storage -> Clear Data.",
        contactEmail: VEYOMINT_CONTACT_EMAIL,
        coppaCompliant: false,
        gdprCompliant: false,
      },
      faqs: [
        {
          question: "Can I play Road Rush without internet?",
          answer: "Yes, all challenge missions, CPU duels, and endless mode work offline.",
        },
      ],
      supportEmail: VEYOMINT_CONTACT_EMAIL,
      sortOrder: 3,
    },
    {
      slug: "kagazgo",
      name: "KagazGo: PDF Scanner & Tools",
      packageName: "com.gprstech.kagazgo",
      tagline: "Scan. Save. Share. — Smart On-Device PDF Scanner & Tools",
      shortDescription:
        "Fast, 100% on-device document scanner and PDF utility with auto-edge detection, ID Card mode, KYC watermarks, and Exact-KB compression.",
      description:
        "KagazGo turns your smartphone into a privacy-first pocket scanner powered by on-device Google ML Kit computer vision. Digitize documents, combine front-and-back ID cards onto one page, stamp KYC anti-fraud watermarks, merge PDFs, and compress PDFs to exact KB limits without ever uploading files to a server.",
      category: "utility",
      productStatus: "live",
      platforms: ["android"],
      iconUrl: "/products/kagazgo/icon.png",
      screenshots: [
        "/products/kagazgo/screenshot-1.png",
        "/products/kagazgo/screenshot-2.png",
        "/products/kagazgo/screenshot-3.png",
      ],
      featureGraphic: "/products/kagazgo/feature-graphic.png",
      playStoreUrl:
        "https://play.google.com/store/apps/details?id=com.gprstech.kagazgo",
      version: "1.0.0",
      features: [
        "100% On-device privacy — zero cloud document uploads",
        "Google ML Kit auto-edge detection & perspective crop",
        "ID Card Mode (front & back on a single A4 page)",
        "Exact-KB PDF Compress (<100 KB / <200 KB targets)",
        "KYC anti-fraud watermarking & PDF merge",
      ],
      privacyPolicy: {
        effectiveDate: "2026-11-04",
        lastReviewed: "2026-11-04",
        dataCollected: [
          "Scanned documents and PDFs stay strictly on-device and are never uploaded to Veyomint servers",
          "Device advertising identifier, approximate location/IP address, and ad diagnostics collected by Google Mobile Ads (AdMob) for banner and interstitial ads",
        ],
        thirdParties: [
          {
            name: "Google Mobile Ads (AdMob)",
            purpose: "Banner and interstitial ads (may collect Advertising ID, IP address, and diagnostics)",
            privacyUrl: "https://policies.google.com/technologies/ads",
          },
          {
            name: "Google ML Kit",
            purpose: "100% on-device document edge detection",
            privacyUrl: "https://policies.google.com/privacy",
          },
        ],
        retentionPolicy:
          "All scanned documents and generated PDFs remain strictly inside private app storage on your device.",
        deletionInstructions:
          "Delete documents directly in KagazGo or clear app storage in Android Settings -> Apps -> KagazGo.",
        contactEmail: VEYOMINT_CONTACT_EMAIL,
        coppaCompliant: false,
        gdprCompliant: false,
      },
      faqs: [
        {
          question: "Are my scanned documents uploaded to any server?",
          answer:
            "No. All scanning, cropping, watermarking, and PDF compression run 100% on your device.",
        },
      ],
      supportEmail: VEYOMINT_CONTACT_EMAIL,
      sortOrder: 4,
    },
    {
      slug: "zingqr",
      name: "ZingQR by Veyomint",
      packageName: "com.veyomint.zingqr",
      tagline: "QR codes and digital cards — by Veyomint",
      shortDescription:
        "Veyomint utility for QR generation and shareable digital identity cards — coming to Google Play.",
      description:
        "ZingQR is an in-development Veyomint product for creating branded QR experiences and lightweight digital cards. Store listing and package details will be updated when public release is live.",
      category: "utility",
      productStatus: "coming_soon",
      platforms: ["android"],
      iconUrl: "/marketing/products/zingqr-marketing-banner.jpg",
      screenshots: [],
      featureGraphic: "/marketing/products/zingqr-marketing-banner.jpg",
      playStoreUrl: null,
      version: "0.1.0",
      features: ["Branded QR generation (in development)", "Shareable card layouts (in development)"],
      privacyPolicy: {
        effectiveDate: "2026-12-28",
        lastReviewed: "2026-12-28",
        dataCollected: ["Policy will be finalized before public store release."],
        thirdParties: [],
        retentionPolicy: "TBD before public launch.",
        deletionInstructions: "Contact Veyomint support before launch.",
        contactEmail: VEYOMINT_CONTACT_EMAIL,
        coppaCompliant: false,
        gdprCompliant: false,
      },
      faqs: [
        {
          question: "Is ZingQR available on Google Play yet?",
          answer: "Not yet — follow the product page for updates when the listing goes live.",
        },
      ],
      supportEmail: VEYOMINT_CONTACT_EMAIL,
      sortOrder: 5,
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: { ...product, status: PublishStatus.PUBLISHED },
      create: { ...product, status: PublishStatus.PUBLISHED },
    });
  }
}

async function seedProjects() {
  const projects = [
    {
      slug: "veyomint-digital-platform",
      title: "Veyomint Digital Platform",
      category: "websites",
      studio: StudioType.TECHNOLOGY,
      attribution: "Internal Project",
      headline: "Full-stack Next.js & PostgreSQL platform uniting Studio, Academy, and Admin CMS.",
      summary:
        "Official web platform for Veyomint (veyomint.com), built with Next.js App Router, PostgreSQL, Prisma, transactional payment enrollment, and dynamic CMS management.",
      featured: true,
      platforms: ["Web", "Responsive Desktop & Mobile"],
      technologies: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Tailwind CSS"],
      year: "2026",
      coverImageUrl: "/og-image.png",
      caseStudy: {
        problemOrBrief:
          "Replace static hardcoded pages with a database-driven company platform, admin CMS, and Academy checkout portal.",
        outcome: "Unified Technology Company, Creator Studio, and Academy portal under veyomint.com.",
      },
      publicUrl: "https://veyomint.com",
      demoVideoUrl: null,
      sortOrder: 1,
    },
    {
      slug: "the-sprs-mobile-platform",
      title: "THE SPRS Mobile Application",
      category: "apps",
      studio: StudioType.TECHNOLOGY,
      attribution: "Founder Project",
      headline: "Native Android utility engineered with offline SQLite resilience and fast local indexing.",
      summary:
        "Streamlined Android utility built by Pradeep Singh focusing on reliable offline workflows and clean layout hierarchy.",
      featured: true,
      platforms: ["Android"],
      technologies: ["Android SDK", "Kotlin / Java", "SQLite", "REST APIs"],
      year: "2024",
      coverImageUrl: "/banner.png",
      caseStudy: {
        problemOrBrief: "Deliver instant offline search and smooth UI in low-connectivity environments.",
        outcome: "Consistent sub-50ms local query performance in offline testing.",
      },
      publicUrl: null,
      demoVideoUrl: null,
      sortOrder: 2,
    },
    {
      slug: "mobimist-mobile-suite",
      title: "Mobimist Mobile Experience",
      category: "apps",
      studio: StudioType.TECHNOLOGY,
      attribution: "Founder Project",
      headline: "Cross-platform mobile application built with Flutter and Firebase real-time sync.",
      summary:
        "Cross-platform Flutter mobile experience featuring authentication, cloud document sync, and responsive state handling.",
      featured: true,
      platforms: ["Android", "iOS", "Flutter"],
      technologies: ["Flutter", "Dart", "Firebase Auth", "Cloud Firestore"],
      year: "2024",
      coverImageUrl: "/banner.png",
      caseStudy: {
        problemOrBrief: "Ship a unified iOS and Android experience from a single modular Dart codebase.",
        outcome: "Shared cross-platform architecture with offline-resilient state sync.",
      },
      publicUrl: null,
      demoVideoUrl: null,
      sortOrder: 3,
    },
    {
      slug: "career-charm-learning-platform",
      title: "Career Charm Mobile App",
      category: "apps",
      studio: StudioType.TECHNOLOGY,
      attribution: "Founder Project",
      headline: "Student career roadmap and milestone tracking Android companion.",
      summary:
        "Educational mobile app designed to help students organize learning paths and interview milestones.",
      featured: false,
      platforms: ["Android"],
      technologies: ["Flutter", "REST API", "Firebase"],
      year: "2023",
      coverImageUrl: "/banner.png",
      caseStudy: {
        problemOrBrief: "Give students structured mobile roadmaps and progress checklists.",
        outcome: "Clean card-based learning tracker with fast API sync.",
      },
      publicUrl: null,
      demoVideoUrl: null,
      sortOrder: 4,
    },
    {
      slug: "coffee-buz-cafe-experience",
      title: "Coffee Buz Mobile Concept",
      category: "apps",
      studio: StudioType.TECHNOLOGY,
      attribution: "Concept or Experiment",
      headline: "Artisanal coffee ordering UI/UX prototype and Flutter micro-interaction exploration.",
      summary:
        "Interactive UI/UX exploration testing progressive beverage modifier sheets and dark-surface checkout choreography.",
      featured: false,
      platforms: ["Figma", "Flutter Prototype"],
      technologies: ["Figma", "Flutter UI", "Micro-interactions"],
      year: "2024",
      coverImageUrl: "/banner.png",
      caseStudy: {
        problemOrBrief: "Simplify multi-option drink customization without cluttered forms.",
        outcome: "Reusable progressive-disclosure bottom-sheet interaction pattern.",
      },
      publicUrl: null,
      demoVideoUrl: null,
      sortOrder: 5,
    },
    {
      slug: "toonacharya-creative-animation-showcase",
      title: "ToonAcharya 2D & 3D Animation Showcase",
      category: "animation",
      studio: StudioType.CREATIVE,
      attribution: "Veyomint Creative Studio",
      headline: "Character-driven 2D/3D animation and retention-focused YouTube storytelling.",
      summary:
        "Original animation episodes, tutorials, and shorts produced under ToonAcharya, demonstrating character rigging, staging, compositing, sound design, and pacing.",
      featured: true,
      platforms: ["YouTube", "Video", "Animation"],
      technologies: ["Adobe Animate CC", "Blender", "After Effects", "Premiere Pro"],
      year: "2024 - 2026",
      coverImageUrl: "/creative/toon-acharya-hero.jpg",
      caseStudy: {
        creativeDiscipline: "Studio Reel",
        durationLabel: "113+ Releases",
        frameRate: "24 fps",
        problemOrBrief:
          "Create memorable character animation that maintains high viewer retention across long-form and short-form video.",
        outcome: "Built an active animation studio pipeline and library powering Veyomint Creative Studio & Academy.",
        galleryImages: [
          { url: "/creative/toon-acharya-hero.jpg", caption: "ToonAcharya studio banner & key visual" },
          { url: "/creative/sandeep-studio.png", caption: "Veyomint 2D animation production workspace" },
        ],
      },
      publicUrl: "https://www.youtube.com/@ToonAcharya",
      demoVideoUrl: "https://www.youtube.com/@ToonAcharya",
      sortOrder: 6,
    },
    {
      slug: "scary-crow-chalawa",
      title: "छलावा, काला चक्र & काले तंत्र में कैद रेडियो",
      category: "animation",
      studio: StudioType.CREATIVE,
      attribution: "Veyomint Creative Studio (@ScaryCrow-v8v)",
      headline: "Atmospheric 2D horror & occult suspense anthology with 464.4K+ organic views.",
      summary:
        "Long-form 2D horror storytelling featuring layered night village backgrounds, eerie radio light-bloom effects, custom occult character rigs, and gripping sound design.",
      featured: true,
      platforms: ["YouTube", "YouTube Shorts", "2D Animation"],
      technologies: ["Adobe Animate CC", "Character Rigging", "Lip Sync", "Atmospheric FX"],
      year: "2026",
      coverImageUrl: "/creative/projects/scary-kaala-chakra.png",
      caseStudy: {
        creativeDiscipline: "Horror & Suspense",
        durationLabel: "34:07",
        frameRate: "24 fps",
        youtubeEmbedId: "YfWSIVbwI0M",
        problemOrBrief:
          "Maintain high audience watch-time across 30+ minute Hindi horror episodes using mood lighting, expressive fear acting, and stylized 2D staging.",
        outcome:
          "Achieved 464.4K+ views across Scary Crow episodes (456K+ views on Chalawa alone) while building reusable horror environment & Tantrik character rigs.",
        galleryImages: [
          { url: "/creative/projects/scary-kaala-chakra.png", caption: "Kaala Chakra key ritual frame" },
          { url: "/creative/projects/scary-kaala-tantra-radio.png", caption: "Cursed radio lighting & compositing study" },
          { url: "/creative/projects/scary-trapped-voices.png", caption: "Suspense silhouette & atmospheric fog frame" },
          { url: "/creative/projects/choukhat-village-night.png", caption: "Nocturnal village courtyard background art" },
          { url: "/creative/projects/scary-kaala-saaya.png", caption: "Kaala Saaya corridor mood lighting" },
          { url: "/creative/projects/chalawa-shorts-grid.jpg", caption: "Vertical Shorts cutdowns & retention hooks" },
          { url: "/creative/projects/horror-forest-grid.jpg", caption: "Horror forest staging & palette sheets" },
        ],
        characterSheets: [
          { name: "Tantrik Antagonist", category: "Horror & Modern", imageUrl: "/creative/characters/char-tantrik.png" },
          { name: "Field Reporter", category: "Horror & Modern", imageUrl: "/creative/characters/char-reporter.png" },
          { name: "Police Inspector", category: "Horror & Modern", imageUrl: "/creative/characters/char-inspector.png" },
        ],
      },
      publicUrl: "https://www.youtube.com/watch?v=YfWSIVbwI0M",
      demoVideoUrl: "https://www.youtube.com/watch?v=YfWSIVbwI0M",
      sortOrder: 7,
    },
    {
      slug: "rahasyamayi-lakadhara",
      title: "रहस्यमयी लकड़हारा — पिछले जन्म का कर्ज",
      category: "animation",
      studio: StudioType.CREATIVE,
      attribution: "Veyomint Creative Studio (@ToonAcharya)",
      headline: "Traditional Indian folklore storytelling anchored by expressive Kisan rigging and custom hand poses.",
      summary:
        "Moral and mystical village drama crafted with modular hand-gesture libraries, layered pond/forest parallax scenes, and clean character acting.",
      featured: true,
      platforms: ["YouTube", "2D Animation"],
      technologies: ["Adobe Animate CC", "Storyboarding", "Modular Hand Rigs", "Lip Sync"],
      year: "2026",
      coverImageUrl: "/creative/projects/jadui-beej.jpg",
      caseStudy: {
        creativeDiscipline: "Indian Storytelling",
        durationLabel: "4:43",
        frameRate: "24 fps",
        youtubeEmbedId: "tS38Fz0OXXo",
        problemOrBrief:
          "Convey emotional warmth and supernatural tension in rural folklore without heavy frame-by-frame budgets.",
        outcome:
          "Engineered a reusable Kisan puppet and articulated hand-pose library that accelerated dialogue animation turnaround.",
        galleryImages: [
          { url: "/creative/projects/jadui-beej.jpg", caption: "Magical seed forest focal composition" },
          { url: "/creative/projects/pond-ghost-scene.jpg", caption: "Moonlit pond encounter lighting frame" },
          { url: "/creative/projects/tilasmi-mayna.png", caption: "Enchanted bird storytelling sequence" },
          { url: "/creative/projects/tut-money-anim.jpg", caption: "Secondary motion & prop interaction breakdown" },
        ],
        characterSheets: [
          { name: "Village Kisan", category: "Traditional", imageUrl: "/creative/characters/char-kisan.png" },
          { name: "Articulated Hand Poses", category: "Rigging", imageUrl: "/creative/characters/char-hand-poses.png" },
          { name: "Village Mukhiya", category: "Traditional", imageUrl: "/creative/characters/char-mukhiya.png" },
        ],
      },
      publicUrl: "https://www.youtube.com/watch?v=tS38Fz0OXXo",
      demoVideoUrl: "https://www.youtube.com/watch?v=tS38Fz0OXXo",
      sortOrder: 8,
    },
    {
      slug: "raja-ka-bhram",
      title: "राजा का भ्रम — विधि का विधान",
      category: "animation",
      studio: StudioType.CREATIVE,
      attribution: "Veyomint Creative Studio (@ToonAcharya)",
      headline: "Long-form mythological character drama featuring 4-angle Sadhu turnarounds and royal court staging.",
      summary:
        "70-minute philosophical parable crafted with multi-angle character sheets, royal palace backgrounds, and restrained classical pacing.",
      featured: false,
      platforms: ["YouTube", "2D Animation"],
      technologies: ["Adobe Animate CC", "4-Pose Turnarounds", "Character Acting", "Background Art"],
      year: "2026",
      coverImageUrl: "/creative/projects/vidhi-ka-vidhan.png",
      caseStudy: {
        creativeDiscipline: "Character Animation",
        durationLabel: "1:10:00",
        frameRate: "24 fps",
        problemOrBrief:
          "Sustain visual variety and emotional gravitas over a full 70-minute mythological narrative.",
        outcome:
          "Built 4-angle turnarounds and royal court perspective plates enabling fast multi-camera scene cuts.",
        galleryImages: [
          { url: "/creative/projects/vidhi-ka-vidhan.png", caption: "Opening mythological title & palace vista" },
          { url: "/creative/projects/vidhi-sadhu-king.png", caption: "Royal confrontation between King & Sadhu" },
          { url: "/creative/projects/raja-parrot-scene.jpg", caption: "Courtyard parable dialogue framing" },
          { url: "/creative/projects/raja-ka-bhram.png", caption: "Philosophical turning-point visual study" },
          { url: "/creative/projects/raja-forest-scene.jpg", caption: "Forest exile atmospheric background" },
        ],
        characterSheets: [
          { name: "Sadhu 4-Pose Sheet", category: "Mythological", imageUrl: "/creative/characters/char-sadhu-4pose.png" },
          { name: "Purple Turban Elder", category: "Folk", imageUrl: "/creative/characters/char-purple-turban.png" },
          { name: "Royal Narrator", category: "Mythological", imageUrl: "/creative/characters/char-narrator.png" },
        ],
      },
      publicUrl: "https://www.youtube.com/@ToonAcharya",
      demoVideoUrl: null,
      sortOrder: 9,
    },
    {
      slug: "garib-ki-barish",
      title: "गरीब पाव भाजी वाला & गाँव की बारिश",
      category: "animation",
      studio: StudioType.CREATIVE,
      attribution: "Veyomint Creative Studio (@ToonAcharya)",
      headline: "Emotional social-drama animation showcasing layered rain FX, Indian street props, and saree rigs.",
      summary:
        "Heartfelt urban-to-rural social narrative highlighting weather overlay pipelines, warm street-cart lighting, and detailed female character movement.",
      featured: true,
      platforms: ["YouTube", "2D Animation"],
      technologies: ["Adobe Animate CC", "Rain & Particle FX", "Saree Rigging", "Compositing"],
      year: "2026",
      coverImageUrl: "/creative/projects/garib-pav-bhaji.png",
      caseStudy: {
        creativeDiscipline: "Animation Process",
        durationLabel: "23:00",
        frameRate: "24 fps",
        youtubeEmbedId: "JcdTvEp4GPY",
        problemOrBrief:
          "Depict relatable everyday Indian street and monsoon environments with fluid fabric acting and warm empathy.",
        outcome:
          "Delivered multi-layered city street & terrace rain templates paired with reusable Saree & Salwar character rigs.",
        galleryImages: [
          { url: "/creative/projects/garib-pav-bhaji.png", caption: "Evening street stall key frame" },
          { url: "/creative/projects/garib-pav-bhaji-city.png", caption: "Urban market perspective background" },
          { url: "/creative/projects/garib-ki-barish.png", caption: "Layered monsoon rain compositing pass" },
          { url: "/creative/projects/terrace-bg.png", caption: "Rooftop evening background plate" },
          { url: "/creative/projects/thand-mein-barish.png", caption: "Cold monsoon emotional scene lighting" },
          { url: "/creative/projects/tut-sitting-pose.jpg", caption: "Seated character blocking breakdown" },
        ],
        characterSheets: [
          { name: "Saree Heroine", category: "Female", imageUrl: "/creative/characters/char-heroine-saree.png" },
          { name: "Maroon Sari Character", category: "Female", imageUrl: "/creative/characters/char-maroon-sari.png" },
          { name: "Green Salwar Character", category: "Female", imageUrl: "/creative/characters/char-green-salwar.png" },
        ],
      },
      publicUrl: "https://www.youtube.com/watch?v=JcdTvEp4GPY",
      demoVideoUrl: "https://www.youtube.com/watch?v=JcdTvEp4GPY",
      sortOrder: 10,
    },
    {
      slug: "premanand-shorts-and-cutout",
      title: "प्रेमानंद जी 2D & StoryCutout Studio",
      category: "animation",
      studio: StudioType.CREATIVE,
      attribution: "Veyomint Creative Studio (@ToonAcharya)",
      headline: "30 FPS devotional Shorts pipeline combining clean cutout rigs and kinetic locomotion.",
      summary:
        "High-cadence vertical 2D Shorts and experimental cutout workflows designed for rapid turnaround without sacrificing spiritual warmth.",
      featured: false,
      platforms: ["YouTube Shorts", "Instagram Reels", "2D Cutout"],
      technologies: ["Adobe Animate CC", "30 FPS Shorts Pipeline", "Cutout Puppets", "Motion Graphics"],
      year: "2026",
      coverImageUrl: "/creative/projects/premanand-scene.jpg",
      caseStudy: {
        creativeDiscipline: "Experimental Animation",
        durationLabel: "8:58",
        frameRate: "30 fps",
        youtubeEmbedId: "DFtDGKD61lM",
        problemOrBrief:
          "Produce crisp 30 FPS devotional vertical stories at rapid weekly cadence for mobile-first audiences.",
        outcome:
          "Streamlined puppet cutout templates and run-cycle presets for fast Shorts serialization.",
        galleryImages: [
          { url: "/creative/projects/premanand-scene.jpg", caption: "Devotional discourse visual composition" },
          { url: "/creative/projects/neeli-roshni-overview.jpg", caption: "Blue-hour stylistic lighting overview" },
        ],
        characterSheets: [
          { name: "Spiritual Youth", category: "Mythological", imageUrl: "/creative/characters/char-spiritual-youth.jpg" },
          { name: "Madhav Study", category: "Folk", imageUrl: "/creative/characters/char-madhav.png" },
          { name: "Run Cycle Sheet", category: "Experimental", imageUrl: "/creative/characters/char-run-cycle.png" },
        ],
      },
      publicUrl: "https://www.youtube.com/watch?v=DFtDGKD61lM",
      demoVideoUrl: "https://www.youtube.com/watch?v=DFtDGKD61lM",
      sortOrder: 11,
    },
  ];

  for (const project of projects) {
    await prisma.project.upsert({
      where: { slug: project.slug },
      update: { ...project, status: PublishStatus.PUBLISHED },
      create: { ...project, status: PublishStatus.PUBLISHED },
    });
  }
}

async function seedTeamAndFaqs() {
  await prisma.teamMember.upsert({
    where: { slug: "pradeep-singh" },
    update: {
      name: "Pradeep Singh",
      role: "Founder, Software Engineer & Creative Director",
      department: "Leadership",
      specialization: "Next.js + PostgreSQL Architecture, Mobile Engineering & Creative Direction",
      location: "India",
      bio: "Full-stack software engineer and 2D/3D animation creator leading Veyomint across mobile/web engineering and ToonAcharya creative storytelling.",
      avatarUrl: "/logo.png",
      capabilities: [
        "Next.js, TypeScript & PostgreSQL Architecture",
        "Flutter & Native Android Engineering",
        "2D & 3D Character Animation (Blender / After Effects)",
        "Retention-Focused Video Storytelling",
      ],
      socialLinks: [
        { label: "Portfolio", url: "https://gprspradeep.netlify.app" },
        { label: "YouTube (@ToonAcharya)", url: "https://www.youtube.com/@ToonAcharya" },
        { label: "LinkedIn", url: "https://www.linkedin.com/company/gprstech" },
        { label: "X", url: "https://x.com/gprstech" },
      ],
      experience: [
        {
          company: "Veyomint",
          role: "Founder, Software Engineer & Creative Director",
          location: "India",
          period: "Present",
          highlights: [
            "Architected Veyomint Technology Studio, Creator Studio, and Veyomint Academy on Next.js & PostgreSQL",
            "Built and shipped Flutter & native Android apps including KagazGo and Balloon Kingdom",
            "Directed creative animation workflows and retention-driven production standards",
          ],
        },
      ],
      achievements: [
        {
          title: "KagazGo, Road Rush, Block Puzzle & Balloon Kingdom",
          subtitle: "Shipped Android utility and mobile game portfolio",
          url: "https://veyomint.com/products",
        },
        {
          title: "Veyomint Platform & Academy",
          subtitle: "Full-stack Next.js, PostgreSQL, Razorpay & multi-role education engine",
          url: "https://veyomint.com",
        },
      ],
      sortOrder: 1,
      status: PublishStatus.PUBLISHED,
    },
    create: {
      slug: "pradeep-singh",
      name: "Pradeep Singh",
      role: "Founder, Software Engineer & Creative Director",
      department: "Leadership",
      specialization: "Next.js + PostgreSQL Architecture, Mobile Engineering & Creative Direction",
      location: "India",
      bio: "Full-stack software engineer and 2D/3D animation creator leading Veyomint across mobile/web engineering and ToonAcharya creative storytelling.",
      avatarUrl: "/logo.png",
      capabilities: [
        "Next.js, TypeScript & PostgreSQL Architecture",
        "Flutter & Native Android Engineering",
        "2D & 3D Character Animation (Blender / After Effects)",
        "Retention-Focused Video Storytelling",
      ],
      socialLinks: [
        { label: "Portfolio", url: "https://gprspradeep.netlify.app" },
        { label: "YouTube (@ToonAcharya)", url: "https://www.youtube.com/@ToonAcharya" },
        { label: "LinkedIn", url: "https://www.linkedin.com/company/gprstech" },
        { label: "X", url: "https://x.com/gprstech" },
      ],
      experience: [
        {
          company: "Veyomint",
          role: "Founder, Software Engineer & Creative Director",
          location: "India",
          period: "Present",
          highlights: [
            "Architected Veyomint Technology Studio, Creator Studio, and Veyomint Academy on Next.js & PostgreSQL",
            "Built and shipped Flutter & native Android apps including KagazGo and Balloon Kingdom",
            "Directed creative animation workflows and retention-driven production standards",
          ],
        },
      ],
      achievements: [
        {
          title: "KagazGo, Road Rush, Block Puzzle & Balloon Kingdom",
          subtitle: "Shipped Android utility and mobile game portfolio",
          url: "https://veyomint.com/products",
        },
        {
          title: "Veyomint Platform & Academy",
          subtitle: "Full-stack Next.js, PostgreSQL, Razorpay & multi-role education engine",
          url: "https://veyomint.com",
        },
      ],
      sortOrder: 1,
      status: PublishStatus.PUBLISHED,
    },
  });

  await prisma.teamMember.upsert({
    where: { slug: "sandeep-singh" },
    update: {
      name: "Sandeep Singh",
      role: "Senior 2D Animator",
      department: "Creative Studio",
      specialization: "2D Character Animation, Lip-Sync, Storyboarding & Indian Storytelling",
      location: "Noida, Uttar Pradesh, India",
      bio: "Senior 2D Animator at Veyomint creating suspense horror, mythological, and folklore animation series for Scary Crow (@ScaryCrow-v8v) and Toon Acharya (@ToonAcharya).",
      avatarUrl: "/team/sandeep-profile.jpg",
      capabilities: [
        "Adobe Animate CC",
        "Character Animation",
        "Character Design",
        "Lip Sync",
        "Storyboarding",
        "Visual Storytelling",
        "Motion Graphics",
        "Traditional Frame-by-Frame Animation",
        "2D / 3D Awareness",
      ],
      socialLinks: [
        { label: "LinkedIn", url: "https://www.linkedin.com/in/sandeep-singh-3a7297456/" },
        { label: "YouTube (@ToonAcharya)", url: "https://www.youtube.com/@ToonAcharya" },
        { label: "YouTube (@ScaryCrow-v8v)", url: "https://www.youtube.com/@ScaryCrow-v8v" },
        { label: "Instagram", url: "https://www.instagram.com/toonacharya" },
        { label: "Telegram", url: "https://t.me/Toonacharya" },
      ],
      experience: [
        {
          company: "Veyomint",
          role: "Senior 2D Animator",
          location: "Noida, Uttar Pradesh, India",
          period: "Dec 2025 – Present",
          highlights: [
            "Directed end-to-end 2D horror, folklore, and mythological animation episodes from storyboard to master export",
            "Designed reusable character turnarounds, saree/costume rigs, and articulated hand-pose libraries in Adobe Animate CC",
            "Executed 24 FPS dialogue acting, Hindi lip-sync, and layered rain/night atmospheric compositing",
            "Produced viral long-form and Shorts animation releases across Scary Crow and Toon Acharya",
          ],
        },
      ],
      achievements: [
        {
          title: "Scary Crow Horror Anthology (@ScaryCrow-v8v)",
          subtitle: "Creator & Lead Animator",
          metric: "464.4K+ views across 7 episodes (456K+ on Chalawa)",
          url: "https://www.youtube.com/@ScaryCrow-v8v",
        },
        {
          title: "Toon Acharya Storytelling & Tutorials (@ToonAcharya)",
          subtitle: "Lead Animator & Instructor",
          metric: "113+ published animations and educational breakdowns",
          url: "https://www.youtube.com/@ToonAcharya",
        },
      ],
      sortOrder: 2,
      status: PublishStatus.PUBLISHED,
    },
    create: {
      slug: "sandeep-singh",
      name: "Sandeep Singh",
      role: "Senior 2D Animator",
      department: "Creative Studio",
      specialization: "2D Character Animation, Lip-Sync, Storyboarding & Indian Storytelling",
      location: "Noida, Uttar Pradesh, India",
      bio: "Senior 2D Animator at Veyomint creating suspense horror, mythological, and folklore animation series for Scary Crow (@ScaryCrow-v8v) and Toon Acharya (@ToonAcharya).",
      avatarUrl: "/team/sandeep-profile.jpg",
      capabilities: [
        "Adobe Animate CC",
        "Character Animation",
        "Character Design",
        "Lip Sync",
        "Storyboarding",
        "Visual Storytelling",
        "Motion Graphics",
        "Traditional Frame-by-Frame Animation",
        "2D / 3D Awareness",
      ],
      socialLinks: [
        { label: "LinkedIn", url: "https://www.linkedin.com/in/sandeep-singh-3a7297456/" },
        { label: "YouTube (@ToonAcharya)", url: "https://www.youtube.com/@ToonAcharya" },
        { label: "YouTube (@ScaryCrow-v8v)", url: "https://www.youtube.com/@ScaryCrow-v8v" },
        { label: "Instagram", url: "https://www.instagram.com/toonacharya" },
        { label: "Telegram", url: "https://t.me/Toonacharya" },
      ],
      experience: [
        {
          company: "Veyomint",
          role: "Senior 2D Animator",
          location: "Noida, Uttar Pradesh, India",
          period: "Dec 2025 – Present",
          highlights: [
            "Directed end-to-end 2D horror, folklore, and mythological animation episodes from storyboard to master export",
            "Designed reusable character turnarounds, saree/costume rigs, and articulated hand-pose libraries in Adobe Animate CC",
            "Executed 24 FPS dialogue acting, Hindi lip-sync, and layered rain/night atmospheric compositing",
            "Produced viral long-form and Shorts animation releases across Scary Crow and Toon Acharya",
          ],
        },
      ],
      achievements: [
        {
          title: "Scary Crow Horror Anthology (@ScaryCrow-v8v)",
          subtitle: "Creator & Lead Animator",
          metric: "464.4K+ views across 7 episodes (456K+ on Chalawa)",
          url: "https://www.youtube.com/@ScaryCrow-v8v",
        },
        {
          title: "Toon Acharya Storytelling & Tutorials (@ToonAcharya)",
          subtitle: "Lead Animator & Instructor",
          metric: "113+ published animations and educational breakdowns",
          url: "https://www.youtube.com/@ToonAcharya",
        },
      ],
      sortOrder: 2,
      status: PublishStatus.PUBLISHED,
    },
  });

  // LinkedIn-supplied team profiles seeded as DRAFT starter rows so Super Admin
  // can complete verified designation, bio, photo, and skills without overwriting edits.
  const linkedinDraftRoster = [
    {
      slug: "satyam-garg",
      name: "Satyam Garg",
      linkedinUrl: "https://www.linkedin.com/in/satyamgarg13/",
      sortOrder: 3,
    },
    {
      slug: "veerbahadur-sen",
      name: "Veerbahadur Sen",
      linkedinUrl: "https://www.linkedin.com/in/veerbahadur-sen-a70965221/",
      sortOrder: 4,
    },
    {
      slug: "vikas-dwivedi",
      name: "Vikas Dwivedi",
      linkedinUrl: "https://www.linkedin.com/in/vikas-dwivedi-668328227/",
      sortOrder: 5,
    },
    {
      slug: "nisha-chaurasiya",
      name: "Nisha Chaurasiya",
      linkedinUrl: "https://www.linkedin.com/in/nisha-chaurasiya-6a3097234/",
      sortOrder: 6,
    },
  ];

  for (const draft of linkedinDraftRoster) {
    await prisma.teamMember.upsert({
      where: { slug: draft.slug },
      update: {},
      create: {
        slug: draft.slug,
        name: draft.name,
        role: "Engineer (Complete in Super Admin)",
        department: "Engineering",
        specialization: null,
        location: null,
        bio: "Draft team profile ready for Super Admin completion and publishing.",
        avatarUrl: null,
        capabilities: [],
        socialLinks: [{ label: "LinkedIn", url: draft.linkedinUrl }],
        experience: [],
        achievements: [],
        sortOrder: draft.sortOrder,
        status: PublishStatus.DRAFT,
      },
    });
  }

  const faqs = [
    {
      scope: "general",
      question: "Where is Veyomint based and who do you work with?",
      answer:
        "Veyomint is headquartered in Noida, India. We work with founders, studios, and creators in India, the US, the UK, and worldwide on remote-friendly milestones (IST, GMT, and EST calls).",
      sortOrder: 1,
    },
    {
      scope: "studio",
      question: "What does Veyomint build in Technology Studio vs Creator Studio?",
      answer:
        "Technology Studio builds mobile apps (Flutter/Android), full-stack web platforms (Next.js/PostgreSQL), custom admin software, and practical AI automations. Creator Studio produces 2D/3D animations, motion graphics, explainers, and YouTube/short-form edits.",
      sortOrder: 2,
    },
    {
      scope: "creative",
      question: "Where are Animation Studio packages and pricing listed?",
      answer:
        "Published YouTube animation packages live at /services/creative#pricing. The legacy /store/services URL redirects there. GST, revision counts, and delivery windows are confirmed in writing before kickoff.",
      sortOrder: 3,
    },
    {
      scope: "store",
      question: "What license do Creative Store downloads include?",
      answer:
        "Each asset page and checkout summary states the commercial license for that SKU. License verification and download history are available from your signed-in Store account after purchase.",
      sortOrder: 4,
    },
    {
      scope: "hire",
      question: "How do I hire a voice artist or script writer safely?",
      answer:
        "Browse verified creators at /store/creators. Personal phone numbers are not shown publicly — use the Hire via Veyomint button so our Creator Studio team mediates scope, rates, and delivery on WhatsApp +91 88158 28455.",
      sortOrder: 5,
    },
    {
      scope: "academy",
      question: "What do I get after enrolling in a Veyomint Academy course?",
      answer:
        "Immediately after payment verification, your Student Dashboard unlocks your batch WhatsApp Community invite, Telegram Community invite, and the regular live class schedule with meeting links and session recordings.",
      sortOrder: 6,
    },
  ];

  for (const faq of faqs) {
    const existing = await prisma.faq.findFirst({
      where: { question: faq.question },
      select: { id: true },
    });
    if (!existing) {
      await prisma.faq.create({
        data: { ...faq, status: PublishStatus.PUBLISHED },
      });
    }
  }
}

async function seedStarterCourses() {
  const academy = await prisma.academy.upsert({
    where: { slug: "veyomint" },
    update: {},
    create: {
      slug: "veyomint",
      name: "Veyomint Academy",
      tagline: "Practical 2D Animation, Creative Production & Modern Software Engineering Cohorts",
      logoUrl: "/logo.png",
      status: AcademyStatus.ACTIVE,
      planTier: "ENTERPRISE",
      subscriptionStatus: SubscriptionStatus.ACTIVE,
    },
  });

  const existingTeacher = await prisma.teacherProfile.findFirst({
    where: { academyId: academy.id, name: "Sandeep Singh" },
    select: { id: true },
  });
  const sandeepTeacherId = existingTeacher
    ? existingTeacher.id
    : (
        await prisma.teacherProfile.create({
          data: {
            academyId: academy.id,
            name: "Sandeep Singh",
            specialization: "2D Character Animation, Adobe Animate CC & Storytelling",
            bio: "Senior 2D Animator at Veyomint leading ToonAcharya & Scary Crow productions.",
            avatarUrl: "/team/sandeep-profile.jpg",
          },
          select: { id: true },
        })
      ).id;
  const courses = [
    {
      slug: "2d-character-animation-fundamentals",
      title: "2D Character Animation & Storytelling Mastery",
      subtitle:
        "Learn storyboarding, rigging, expressive timing, lip-sync, and sound design from scratch.",
      descriptionMd:
        "A practical, production-focused cohort designed for aspiring creators and animators. Build real animated scenes end-to-end with live mentor feedback, community critique, and recorded replays.",
      category: "animation",
      level: "Beginner to Intermediate",
      thumbnailUrl: "/marketing/academy/course-2d-cover.jpg",
      priceMinor: 299900,
      compareAtMinor: 399900,
      currency: "INR",
      durationLabel: "8 Weeks • Live + Recorded",
      scheduleSummary: "Mon, Wed, Fri • 8:00 PM IST",
      instructorName: "Sandeep Singh (ToonAcharya)",
      sortOrder: 1,
      modules: [
        {
          title: "Module 1: Storyboarding, Framing & Timing",
          lessons: [
            { title: "Visual storytelling & beat boards", durationMinutes: 45, isFreePreview: true },
            { title: "Animation timing, spacing & anticipation", durationMinutes: 60, isFreePreview: false },
          ],
        },
        {
          title: "Module 2: Character Rigging, Acting & Lip Sync",
          lessons: [
            { title: "Clean vector character setup & layering", durationMinutes: 60, isFreePreview: false },
            { title: "Expressive lip sync & facial acting", durationMinutes: 75, isFreePreview: false },
          ],
        },
        {
          title: "Module 3: Compositing, Sound Design & Publishing",
          lessons: [
            { title: "After Effects lighting & camera polish", durationMinutes: 60, isFreePreview: false },
            { title: "Audio mixing & YouTube retention packaging", durationMinutes: 50, isFreePreview: false },
          ],
        },
      ],
    },
    {
      slug: "3d-blender-creator-studio",
      title: "3D Animation Pipeline with Blender for Creators",
      subtitle:
        "Master 3D staging, character animation, lighting, and rendering for high-retention stories.",
      descriptionMd:
        "Go from Blender fundamentals to complete 3D animated shots ready for YouTube and client production. Includes regular live classes, project files, and private WhatsApp/Telegram creator groups.",
      category: "animation",
      level: "Beginner to Intermediate",
      thumbnailUrl: "/marketing/academy/course-3d-cover.jpg",
      priceMinor: 499900,
      compareAtMinor: 649900,
      currency: "INR",
      durationLabel: "10 Weeks • Live + Recorded",
      scheduleSummary: "Tue, Thu, Sat • 8:00 PM IST",
      instructorName: "Sandeep Singh (ToonAcharya)",
      sortOrder: 2,
      modules: [
        {
          title: "Module 1: Blender Modeling & Scene Staging",
          lessons: [
            { title: "Blender workspace & clean topology basics", durationMinutes: 50, isFreePreview: true },
            { title: "Staging environments and camera lenses", durationMinutes: 60, isFreePreview: false },
          ],
        },
        {
          title: "Module 2: Rigging, Keyframing & Lighting",
          lessons: [
            { title: "Character posing & graph editor polish", durationMinutes: 75, isFreePreview: false },
            { title: "Cinematic lighting & render optimization", durationMinutes: 65, isFreePreview: false },
          ],
        },
      ],
    },
  ];

  const DEFAULT_WHATSAPP_CHANNEL_URL = "https://whatsapp.com/channel/0029VbEn8wXGehEMcVDfDj1J";
  const DEFAULT_TELEGRAM_CHANNEL_URL = "https://t.me/Toonacharya";
  const DEFAULT_COMMUNITY_NOTES =
    "Join the official ToonAcharya WhatsApp & Telegram community channels for live class updates and cohort announcements.";

  for (const item of courses) {
    const existing = await prisma.course.findUnique({
      where: { slug: item.slug },
      select: {
        id: true,
        communityLink: { select: { whatsappInviteUrl: true, telegramInviteUrl: true } },
      },
    });

    if (existing) {
      await prisma.course.update({
        where: { id: existing.id },
        data: { compareAtMinor: item.compareAtMinor },
      });
      await prisma.courseCommunityLink.upsert({
        where: { courseId: existing.id },
        update: {
          ...(!existing.communityLink?.whatsappInviteUrl
            ? { whatsappInviteUrl: DEFAULT_WHATSAPP_CHANNEL_URL }
            : {}),
          ...(!existing.communityLink?.telegramInviteUrl
            ? { telegramInviteUrl: DEFAULT_TELEGRAM_CHANNEL_URL }
            : {}),
          communityNotes: DEFAULT_COMMUNITY_NOTES,
        },
        create: {
          courseId: existing.id,
          whatsappInviteUrl: DEFAULT_WHATSAPP_CHANNEL_URL,
          telegramInviteUrl: DEFAULT_TELEGRAM_CHANNEL_URL,
          communityNotes: DEFAULT_COMMUNITY_NOTES,
        },
      });
      await prisma.batch.upsert({
        where: { academyId_code: { academyId: academy.id, code: `${item.slug}-cohort-1` } },
        update: {},
        create: {
          academyId: academy.id,
          courseId: existing.id,
          teacherId: sandeepTeacherId,
          name: "Founding Cohort",
          code: `${item.slug}-cohort-1`,
          scheduleSummary: item.scheduleSummary,
          instructorName: item.instructorName,
          whatsappInviteUrl: DEFAULT_WHATSAPP_CHANNEL_URL,
          telegramInviteUrl: DEFAULT_TELEGRAM_CHANNEL_URL,
          isEnrollmentOpen: true,
          status: PublishStatus.PUBLISHED,
        },
      });
      continue;
    }

    const nextClassDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    nextClassDate.setUTCHours(14, 30, 0, 0); // 8:00 PM IST

    const createdCourse = await prisma.course.create({
      data: {
        academyId: academy.id,
        slug: item.slug,
        title: item.title,
        subtitle: item.subtitle,
        descriptionMd: item.descriptionMd,
        category: item.category,
        level: item.level,
        thumbnailUrl: item.thumbnailUrl,
        priceMinor: item.priceMinor,
        compareAtMinor: item.compareAtMinor,
        currency: item.currency,
        durationLabel: item.durationLabel,
        scheduleSummary: item.scheduleSummary,
        instructorName: item.instructorName,
        isEnrollmentOpen: true,
        status: PublishStatus.PUBLISHED,
        sortOrder: item.sortOrder,
        modules: {
          create: item.modules.map((mod, modIdx) => ({
            title: mod.title,
            sortOrder: modIdx + 1,
            lessons: {
              create: mod.lessons.map((lesson, lessonIdx) => ({
                title: lesson.title,
                durationMinutes: lesson.durationMinutes,
                isFreePreview: lesson.isFreePreview,
                sortOrder: lessonIdx + 1,
              })),
            },
          })),
        },
        communityLink: {
          create: {
            whatsappInviteUrl: DEFAULT_WHATSAPP_CHANNEL_URL,
            telegramInviteUrl: DEFAULT_TELEGRAM_CHANNEL_URL,
            communityNotes: DEFAULT_COMMUNITY_NOTES,
          },
        },
      },
    });

    const createdBatch = await prisma.batch.create({
      data: {
        academyId: academy.id,
        courseId: createdCourse.id,
        teacherId: sandeepTeacherId,
        name: "Founding Cohort",
        code: `${item.slug}-cohort-1`,
        scheduleSummary: item.scheduleSummary,
        instructorName: item.instructorName,
        whatsappInviteUrl: DEFAULT_WHATSAPP_CHANNEL_URL,
        telegramInviteUrl: DEFAULT_TELEGRAM_CHANNEL_URL,
        isEnrollmentOpen: true,
        status: PublishStatus.PUBLISHED,
      },
    });

    await prisma.classSession.create({
      data: {
        academyId: academy.id,
        courseId: createdCourse.id,
        batchId: createdBatch.id,
        title: "Orientation & Studio Pipeline Setup",
        description:
          "Live onboarding session covering tools, community guidelines, and project milestones.",
        startsAt: nextClassDate,
        durationMinutes: 60,
        platform: SessionPlatform.GOOGLE_MEET,
        isPublished: true,
        status: SessionStatus.SCHEDULED,
      },
    });
  }

  const existingAnnouncement = await prisma.announcement.findFirst({
    where: { academyId: academy.id, title: "Welcome to Veyomint Academy" },
    select: { id: true },
  });
  if (!existingAnnouncement) {
    await prisma.announcement.create({
      data: {
        academyId: academy.id,
        title: "Welcome to Veyomint Academy",
        body: "All enrolled students receive automatic cohort batch placement, WhatsApp & Telegram community access, and weekly live session schedules.",
        targetRole: UserRole.USER,
        isPinned: true,
      },
    });
  }
}

async function seedLocationPages() {
  const locations = [
    {
      slug: "noida",
      city: "Noida",
      region: "Delhi NCR",
      seoTitle: "Software & App Development in Noida",
      metaDescription:
        "Veyomint builds mobile apps, Next.js platforms, AI automation, and 2D/3D animation for startups and enterprises in Noida & Delhi NCR.",
      h1: "Software, Mobile App & Creative Studio in Noida",
      heroSummary:
        "From Flutter and native Android apps to full-stack Next.js + PostgreSQL platforms, AI automation, and 2D/3D animation for Noida teams.",
      focusKeyword: "software development company in noida",
      sortOrder: 1,
      bodyMarkdown: `## Engineering & Creative Delivery for Noida Teams

Noida startups, SaaS companies, and digital-first brands need software systems that stay maintainable long after launch. Veyomint pairs **Technology Studio** architecture (Next.js, TypeScript, PostgreSQL, Flutter, AI automation) with **Creator Studio** visual storytelling.

### What We Build for Noida Clients
- **Mobile Application Engineering:** Cross-platform Flutter and native Android builds focused on offline reliability and Play Store compliance.
- **Full-Stack Web & SaaS Platforms:** Type-safe APIs, PostgreSQL schemas with explicit migrations, and role-based admin dashboards.
- **AI Workflow Automation:** Practical LLM triage, structured document extraction, and support workflows tailored to real business processes.
- **2D/3D Animation & Brand Storytelling:** Character rigging, explainer visuals, and retention-ready video production.`,
      faqsJson: [
        {
          question: "Does Veyomint work with startups and SMEs in Noida?",
          answer:
            "Yes. Veyomint supports product teams across Noida, Sector 62/63/135 hubs, Greater Noida, and the broader Delhi NCR region from scoping through production launch.",
        },
        {
          question: "Do clients receive full source code and repository ownership?",
          answer:
            "Yes. All custom client software repositories, database schemas, and deployment documentation belong cleanly to the client upon handover.",
        },
      ],
    },
    {
      slug: "delhi-ncr",
      city: "Delhi NCR",
      region: "Delhi NCR",
      seoTitle: "App, Web & AI Engineering in Delhi NCR",
      metaDescription:
        "Custom software engineering, Flutter apps, AI automation, and 2D/3D animation studio serving Noida, Gurugram, Delhi, and NCR businesses.",
      h1: "Full-Stack Engineering & Animation Across Delhi NCR",
      heroSummary:
        "Unified software engineering, mobile apps, AI workflows, and animated product storytelling for growth-stage teams in Delhi, Noida, and Gurugram.",
      focusKeyword: "mobile app development company in delhi ncr",
      sortOrder: 2,
      bodyMarkdown: `## One Partner Across Engineering & Visual Media

Founders across Delhi, New Delhi, Noida, Greater Noida, Gurugram, Ghaziabad, and Faridabad often split product engineering and creative production across disconnected agencies. Veyomint keeps both disciplined under one studio workflow.

### Core Delhi NCR Capabilities
- End-to-end MVP architecture and database engineering
- Production web portals and B2B client dashboards
- AI automation integrated into existing ERP, CRM, or support pipelines
- Product launch films, character animation, and UI/UX systems`,
      faqsJson: [
        {
          question: "Can we combine app engineering and animation storytelling in one scope?",
          answer:
            "Yes. Our Integrated Product + Storytelling bundle aligns software milestones with launch motion graphics and product explainers.",
        },
      ],
    },
    {
      slug: "gurugram",
      city: "Gurugram",
      region: "Delhi NCR",
      seoTitle: "Custom Software & AI Studio for Gurugram",
      metaDescription:
        "Full-stack Next.js platforms, mobile applications, and AI workflow automation engineered for startups and enterprises in Gurugram.",
      h1: "Custom Software, AI Automation & Mobile Apps in Gurugram",
      heroSummary:
        "Scalable Next.js, PostgreSQL, Flutter, and AI engineering built for SaaS, fintech-adjacent tooling, consumer apps, and enterprise operations in Gurugram.",
      focusKeyword: "custom software development gurugram",
      sortOrder: 3,
      bodyMarkdown: `## Production-Grade Systems Without Bloat

Gurugram product teams prioritize speed without sacrificing clean security boundaries or long-term maintainability. We design modular TypeScript backends, PostgreSQL schemas, and intuitive admin operations portals.`,
      faqsJson: [
        {
          question: "How does Veyomint approach security in custom SaaS builds?",
          answer:
            "Every route validates inputs with Zod on the server, enforces role-based authorization server-side, and records explicit PostgreSQL audit logs.",
        },
      ],
    },
    {
      slug: "bhopal",
      city: "Bhopal",
      region: "Madhya Pradesh",
      seoTitle: "Software & Website Development in Bhopal",
      metaDescription:
        "Reliable mobile apps, modern websites, business automation, and creative video production by Veyomint for businesses in Bhopal.",
      h1: "Website, Mobile App & Digital Solutions in Bhopal",
      heroSummary:
        "Helping Bhopal founders, educational institutions, and growing SMEs launch fast websites, Android/Flutter apps, and automated workflows.",
      focusKeyword: "website development company in bhopal",
      sortOrder: 4,
      bodyMarkdown: `## Practical Technology Solutions for Bhopal Organizations

From custom web platforms and booking/learning portals to mobile utilities and digital storytelling, Veyomint delivers clear scope, transparent milestones, and clean long-term support for organizations across Bhopal.`,
      faqsJson: [
        {
          question: "Can Veyomint build educational portals or academies for Bhopal institutes?",
          answer:
            "Yes. Our Academy & SaaS engineering stack supports cohort scheduling, role-based portals, verified payments, and student workspaces.",
        },
      ],
    },
    {
      slug: "indore",
      city: "Indore",
      region: "Madhya Pradesh",
      seoTitle: "Custom Software & App Studio in Indore",
      metaDescription:
        "Mobile app development, Next.js web engineering, AI automation, and 2D/3D creative production serving startups and SMEs in Indore.",
      h1: "Custom Software, Mobile Apps & Creative Studio for Indore",
      heroSummary:
        "Partnering with Indore businesses and founders on scalable web systems, Flutter mobile applications, AI process automation, and animated media.",
      focusKeyword: "custom software development company in indore",
      sortOrder: 5,
      bodyMarkdown: `## Modernizing Digital Operations in Indore

Indore businesses scaling across retail, logistics, SaaS, and education rely on fast software and clear brand presentation. Veyomint handles full-stack engineering and creative assets cleanly in one place.`,
      faqsJson: [],
    },
    {
      slug: "madhya-pradesh",
      city: "Madhya Pradesh",
      region: "Madhya Pradesh",
      seoTitle: "Software & App Partner Across Madhya Pradesh",
      metaDescription:
        "Veyomint builds mobile apps, custom web platforms, AI automation, and animation for companies across Bhopal, Indore, Jabalpur, Gwalior & Satna.",
      h1: "Technology Engineering & Creative Studio Across Madhya Pradesh",
      heroSummary:
        "Serving startups, traditional enterprises, and creators in Bhopal, Indore, Jabalpur, Gwalior, Satna, Rewa, Ujjain, and Sagar.",
      focusKeyword: "software development company in madhya pradesh",
      sortOrder: 6,
      bodyMarkdown: `## Statewide Digital Transformation Support

Whether upgrading manual spreadsheets into a structured PostgreSQL dashboard or launching a customer-facing Android app, Veyomint partners with businesses across Madhya Pradesh with clear English & Hindi communication.`,
      faqsJson: [],
    },
    {
      slug: "satna",
      city: "Satna",
      region: "Madhya Pradesh",
      seoTitle: "App, Website & Digital Studio for Satna",
      metaDescription:
        "Modern business websites, mobile apps, workflow automation, and creative video production by Veyomint serving Satna and Vindhya businesses.",
      h1: "Modern Websites, Apps & Digital Workflows for Satna",
      heroSummary:
        "Bringing production-grade web development, Android utilities, and creative video storytelling to growing businesses and educators in Satna & Rewa.",
      focusKeyword: "website development company in satna",
      sortOrder: 7,
      bodyMarkdown: `## Reliable Software & Creative Craft Beyond Metro Hubs

Businesses in Satna deserve the same clean architecture, SEO readiness, and responsive support found in major tech hubs—without inflated agency overhead.`,
      faqsJson: [],
    },
  ];

  for (const loc of locations) {
    await prisma.locationPage.upsert({
      where: { slug: loc.slug },
      create: {
        ...loc,
        serviceSlugs: [],
        isPublished: true,
        noIndex: false,
      },
      update: {
        city: loc.city,
        region: loc.region,
        seoTitle: loc.seoTitle,
        metaDescription: loc.metaDescription,
        h1: loc.h1,
        heroSummary: loc.heroSummary,
        bodyMarkdown: loc.bodyMarkdown,
        faqsJson: loc.faqsJson,
        focusKeyword: loc.focusKeyword,
        sortOrder: loc.sortOrder,
        isPublished: true,
      },
    });
  }
}

async function seedBlogPosts() {
  const author = await prisma.user.findFirst({
    where: { role: UserRole.SUPER_ADMIN },
    select: { id: true },
  });

  const posts = [
    {
      slug: "mobile-app-development-cost-architecture-india",
      title: "What Actually Drives Mobile App Development Cost in India",
      category: "article",
      tags: ["mobile", "flutter", "android", "india", "architecture"],
      excerpt:
        "A practical breakdown of scope, cross-platform Flutter vs native Kotlin choices, backend complexity, and maintenance costs for Indian founders.",
      readingTimeMinutes: 6,
      seoTitle: "Mobile App Development Cost Factors in India",
      metaDescription:
        "Understand what shapes mobile app cost in India—Flutter vs Kotlin, backend APIs, offline sync, Play Store compliance, and long-term maintenance.",
      focusKeyword: "mobile app development cost in india",
      contentMarkdown: `## Looking Beyond Arbitrary Hourly Estimates

When founders ask how much a mobile app costs in India, single lump-sum quotes rarely tell the whole story. Engineering cost tracks four concrete architectural decisions:

1. **Client Platform Scope:** Single-codebase **Flutter** apps cut duplicated UI work across Android and iOS, whereas hardware-intensive or OS-deep tools sometimes justify **native Kotlin**.
2. **Offline Storage & Sync:** Utility apps like document scanners or field tools require local storage encryption, conflict resolution, and fast file compression.
3. **Backend & Authorization Surface:** Multi-role portals (Admin, Staff, Customer), payment webhooks, and audit trails require structured PostgreSQL schemas and server-side guards.
4. **Play Store Compliance & Privacy Disclosures:** Verified privacy policies, data-deletion documentation, and crash diagnostics are essential before production submission.

### How to Scope Cleanly Before Building
Start with the smallest workflow that proves real user retention, lock database contracts early, and require clean source ownership from day one.`,
    },
    {
      slug: "choosing-software-development-partner-delhi-ncr",
      title: "How to Choose a Software Development Company in Delhi NCR",
      category: "article",
      tags: ["delhi-ncr", "noida", "gurugram", "engineering", "saas"],
      excerpt:
        "Five technical verification checks—from repository ownership and database migrations to security boundaries—before signing a Delhi NCR build partner.",
      readingTimeMinutes: 5,
      seoTitle: "Choosing a Software Partner in Delhi NCR",
      metaDescription:
        "Evaluate software development companies in Noida, Gurugram, and Delhi NCR using repository ownership, PostgreSQL rigor, and security criteria.",
      focusKeyword: "software development company in delhi ncr",
      contentMarkdown: `## Five Engineering Checks That Prevent Expensive Rewrites

Across Noida, Gurugram, and Delhi NCR, proposals often look similar on slide decks while code quality varies dramatically underneath. Before committing budget, ask five direct engineering questions:

1. **Who owns the Git repository and cloud accounts?** Your organization should hold admin access to source control, PostgreSQL databases, and deployment hosting from week one.
2. **Are database changes tracked through explicit migrations?** Schema drift causes production outages; insist on versioned SQL migrations rather than ad-hoc table edits.
3. **Is input validation enforced at every API boundary?** Client-side form checks alone are cosmetic—API handlers must validate payloads and verify permissions on the server.
4. **How are payments and webhooks verified?** Financial state changes require cryptographic signature verification and idempotent database transactions.
5. **What is the testing baseline?** Automated unit tests for critical business rules plus end-to-end smoke coverage protect every future release.`,
    },
    {
      slug: "flutter-vs-react-native-indian-startups",
      title: "Flutter vs React Native for Indian Product Startups",
      category: "tutorial",
      tags: ["flutter", "react-native", "mobile", "startups"],
      excerpt:
        "Choosing between Flutter and React Native based on team JavaScript background, animation fidelity, and long-term upgrade stability.",
      readingTimeMinutes: 5,
      seoTitle: "Flutter vs React Native for Indian Startups",
      metaDescription:
        "Technical comparison of Flutter and React Native for startups in India covering rendering speed, TypeScript reuse, and long-term maintenance.",
      focusKeyword: "flutter app development company in india",
      contentMarkdown: `## Matching Framework Choice to Your Product

Both **Flutter** and **React Native** ship production mobile applications across Android and iOS, yet they solve slightly different organizational bottlenecks:

- **Choose Flutter when UI predictability and 60fps custom motion matter:** Flutter renders through its own engine, keeping layouts uniform across fragmented Android devices common across India.
- **Choose React Native when your team already shares TypeScript logic heavily with Next.js web:** Shared Zod validation schemas and API clients accelerate small web-first teams.
- **Beware of dependency sprawl in either stack:** Keep native plugin dependencies minimal and test every OS upgrade early.`,
    },
    {
      slug: "ai-workflow-automation-indian-businesses",
      title: "AI Automation for Small and Growing Businesses in India",
      category: "article",
      tags: ["ai", "automation", "india", "operations"],
      excerpt:
        "Where structured LLM workflows deliver genuine time savings in lead triage, document extraction, and internal operations without fragile bots.",
      readingTimeMinutes: 5,
      seoTitle: "AI Automation for Businesses in India",
      metaDescription:
        "Practical guide to implementing reliable AI workflow automation, structured data extraction, and support triage for businesses in India.",
      focusKeyword: "ai automation services in india",
      contentMarkdown: `## Practical AI Starts With Deterministic Boundaries

Most businesses do not need an experimental autonomous chatbot on day one—they need **reliable removal of repetitive manual steps**.

### High-ROI Automation Patterns
- **Structured Inquiry Routing:** Classify incoming project leads by domain, urgency, and required stack before logging clean records in PostgreSQL.
- **Document & Invoice Parsing:** Extract validated JSON fields from receipts, PDFs, or catalogs with strict schema checks and human review for low-confidence edge cases.
- **Knowledge Search Over Verified Docs:** Ground support answers strictly inside approved company documentation so responses never invent policies.`,
    },
    {
      slug: "digital-transformation-madhya-pradesh-businesses",
      title: "Digital Transformation Opportunities for Businesses in Madhya Pradesh",
      category: "article",
      tags: ["madhya-pradesh", "bhopal", "indore", "satna"],
      excerpt:
        "How growing SMEs across Bhopal, Indore, Jabalpur, and Satna replace manual spreadsheets with clean web portals and mobile apps.",
      readingTimeMinutes: 4,
      seoTitle: "Digital Transformation in Madhya Pradesh",
      metaDescription:
        "How SMEs in Bhopal, Indore, Satna, and Madhya Pradesh adopt custom web platforms, billing automation, and mobile apps cleanly.",
      focusKeyword: "software development company in madhya pradesh",
      contentMarkdown: `## Bridging Operational Gaps Across Bhopal, Indore & Satna

Fast-growing regional businesses in Madhya Pradesh often outgrow paper registers and disconnected spreadsheets long before they hire internal software teams.

### Where Regional Teams Start First
1. **Centralized Web Operations Portals:** Real-time visibility into orders, student cohorts, or client inquiries from mobile and desktop browsers.
2. **Android-First Companion Utilities:** Lightweight offline-capable apps built specifically for teams operating on mixed cellular connectivity.
3. **Clear Digital Storytelling:** High-clarity explainer videos and structured service pages so customers outside the immediate city trust and understand the offering.`,
    },
  ];

  const publishedAt = new Date("2026-12-10T10:00:00Z");

  for (const post of posts) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      create: {
        ...post,
        authorId: author?.id ?? null,
        status: PublishStatus.PUBLISHED,
        publishedAt,
      },
      update: {
        title: post.title,
        category: post.category,
        tags: post.tags,
        excerpt: post.excerpt,
        contentMarkdown: post.contentMarkdown,
        readingTimeMinutes: post.readingTimeMinutes,
        seoTitle: post.seoTitle,
        metaDescription: post.metaDescription,
        focusKeyword: post.focusKeyword,
        status: PublishStatus.PUBLISHED,
        publishedAt,
      },
    });
  }
}

async function seedSeoStarterOnceIfNeeded() {
  const marker = await prisma.siteSetting.findUnique({
    where: { key: "seo_initial_seed_v1" },
    select: { id: true },
  });
  if (marker) {
    console.log("SEO starter hubs and articles already seeded; skipping.");
    return;
  }

  await seedLocationPages();
  await seedBlogPosts();
  await prisma.siteSetting.upsert({
    where: { key: "seo_initial_seed_v1" },
    create: {
      key: "seo_initial_seed_v1",
      value: { seededAt: new Date().toISOString() },
    },
    update: {
      value: { seededAt: new Date().toISOString() },
    },
  });
  console.log("SEO starter hubs and articles seeded.");
}

/** Idempotent CMS / Academy / Store catalog sync — safe on Neon prod (no admin password reset). */
async function seedCatalogSync() {
  console.log("[seed] Syncing catalog from repo into DATABASE_URL (production-safe)…");
  await seedSiteSettings();
  await seedServices();
  await seedProducts();
  await seedProjects();
  await seedTeamAndFaqs();
  await seedStarterCourses();
  await seedLocationPages();
  await seedBlogPosts();
  await seedStoreSamples();
  await prisma.siteSetting.upsert({
    where: { key: "seo_initial_seed_v1" },
    create: {
      key: "seo_initial_seed_v1",
      value: { seededAt: new Date().toISOString() },
    },
    update: {
      value: { seededAt: new Date().toISOString(), catalogSyncAt: new Date().toISOString() },
    },
  });
  console.log(
    "[seed] Catalog sync done (services, products, projects, team, FAQs, courses, SEO pages, blog, store assets).",
  );
  console.log(
    "[seed] Note: existing marketing_trust CMS edits are preserved (seed only creates that key if missing).",
  );
}

async function main() {
  if (process.argv.includes("--sync-catalog")) {
    await seedCatalogSync();
    return;
  }

  if (process.argv.includes("--if-empty")) {
    const existingUsers = await prisma.user.count();
    if (existingUsers > 0) {
      console.log("Veyomint PostgreSQL database already seeded; skipping base seed.");
      await seedSeoStarterOnceIfNeeded();
      await seedDevRoleUsers();
      await seedStoreSamples();
      return;
    }
  }

  await seedAdminUser();
  await seedSiteSettings();
  await seedServices();
  await seedProducts();
  await seedProjects();
  await seedTeamAndFaqs();
  await seedStarterCourses();
  await seedLocationPages();
  await seedBlogPosts();
  await prisma.siteSetting.upsert({
    where: { key: "seo_initial_seed_v1" },
    create: {
      key: "seo_initial_seed_v1",
      value: { seededAt: new Date().toISOString() },
    },
    update: {
      value: { seededAt: new Date().toISOString() },
    },
  });
  await seedDevRoleUsers();
  await prisma.supportTicket.updateMany({
    where: {
      OR: [
        { message: { contains: "sfdsfsdfds", mode: "insensitive" } },
        { subject: { contains: "understnd the pricing", mode: "insensitive" } },
      ],
    },
    data: { status: "CLOSED" },
  });
  console.log("Veyomint PostgreSQL seed completed.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
