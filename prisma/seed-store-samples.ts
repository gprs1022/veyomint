import { PublishStatus, StoreAssetCategory, StoreDiscountType } from "@prisma/client";
import { prisma } from "../src/lib/db";

const SAMPLE_ASSETS = [
  {
    slug: "kaala-chakra-horror-bg-pack",
    sku: "VEY-HBG01",
    title: "Kaala Chakra — Horror Scene & BG Pack",
    category: StoreAssetCategory.HORROR_BG,
    shortDesc: "Atmospheric Indian horror backgrounds inspired by @ScaryCrow-v8v's 456K+ view flagship episode.",
    descriptionMd: [
      "## Package Overview",
      "Production-style sample listing created from Sandeep Singh's verified portfolio artwork (`@ScaryCrow-v8v`).",
      "- **Use cases:** Horror storytelling, suspense intros, YouTube thumbnails",
      "- **Format:** Layered PSD / High-res artwork (upload final `.zip` from `/admin/store`)",
      "- **License:** Commercial single-channel license included (`XXXX-XXXX-XXXX-XXXX`)",
    ].join("\n"),
    priceMinor: 49900,
    compareAtMinor: 99900,
    formatLabel: "PSD (Adobe Photoshop)",
    qualityLabel: "4K HD (3840x2160)",
    fileSizeLabel: "Sample Listing",
    itemCountLabel: "Horror Scene Pack",
    thumbnailUrl: "https://sandeepsinghs.netlify.app/images/projects/scary-kaala-chakra.png",
    badgeText: "Flagship",
    featured: true,
    sortOrder: 1,
  },
  {
    slug: "acharya-rishi-4-pose-rig",
    sku: "VEY-RIG01",
    title: "Acharya Rishi — 4-Pose Character Rig Sheet",
    category: StoreAssetCategory.CHARACTER_RIG,
    shortDesc: "Mythological saffron-gold dhoti, rudraksha, and jata top-knot 4-pose production sheet.",
    descriptionMd: [
      "## Character Rig Highlights",
      "- 4-Pose production turnaround sheet for mythological & folk storytelling",
      "- Clean Adobe Animate CC vector proportions",
      "- Ready to attach final `.fla` download package inside `/admin/store`",
    ].join("\n"),
    priceMinor: 39900,
    compareAtMinor: 79900,
    formatLabel: "FLA (Adobe Animate)",
    qualityLabel: "Vector / 4K Ready",
    fileSizeLabel: "Sample Listing",
    itemCountLabel: "4 Poses",
    thumbnailUrl: "https://sandeepsinghs.netlify.app/images/characters/char-sadhu-4pose.png",
    badgeText: "Bestseller",
    featured: true,
    sortOrder: 2,
  },
  {
    slug: "tantrik-mystic-horror-rig",
    sku: "VEY-RIG02",
    title: "Tantrik Mystic — Horror Antagonist Rig",
    category: StoreAssetCategory.CHARACTER_RIG,
    shortDesc: "Facial expression rig built for dark folklore and paranormal YouTube episodes.",
    descriptionMd: [
      "## Character Rig Highlights",
      "- Expressive horror antagonist character sheet from the Scary Crow series",
      "- Ideal for dramatic close-ups and lip-sync scenes",
      "- Commercial license key issued instantly on purchase",
    ].join("\n"),
    priceMinor: 29900,
    compareAtMinor: 59900,
    formatLabel: "FLA (Adobe Animate)",
    qualityLabel: "Vector / 24 FPS",
    fileSizeLabel: "Sample Listing",
    itemCountLabel: "Expression Rig",
    thumbnailUrl: "https://sandeepsinghs.netlify.app/images/characters/char-tantrik.png",
    badgeText: "Horror",
    featured: true,
    sortOrder: 3,
  },
  {
    slug: "indian-village-folk-character-bundle",
    sku: "VEY-BND01",
    title: "Indian Village & Saree Character Bundle",
    category: StoreAssetCategory.BUNDLE,
    shortDesc: "Starter character sheet collection featuring Kaveri, Mohan Kisan, Sarpanch Mukhiya, and Ramu Kaka.",
    descriptionMd: [
      "## What's Inside This Sample Bundle",
      "- **Kaveri** — 3-angle saree pose library",
      "- **Mohan Kisan** — Adobe Animate symbol rig",
      "- **Sarpanch Mukhiya** — Layered turban & shawl character",
      "- **Ramu Kaka** — Folk elder head & mustache rig",
    ].join("\n"),
    priceMinor: 99900,
    compareAtMinor: 199900,
    formatLabel: "FLA Bundle",
    qualityLabel: "Vector / 4K Ready",
    fileSizeLabel: "Sample Listing",
    itemCountLabel: "4 Characters",
    thumbnailUrl: "https://sandeepsinghs.netlify.app/images/characters/char-heroine-saree.png",
    badgeText: "Bundle -50%",
    featured: true,
    sortOrder: 4,
  },
  {
    slug: "vidhi-ka-vidhan-moral-story-bg",
    sku: "VEY-BG01",
    title: "Vidhi Ka Vidhan — Royal Court BG Pack",
    category: StoreAssetCategory.PSD_BACKGROUND,
    shortDesc: "Layered moral drama and mythological palace scene artwork from @ToonAcharya.",
    descriptionMd: [
      "## Scene Artwork Details",
      "- Ideal for Raja-Rani, moral stories, and historical Hindi storytelling",
      "- Tuned for smooth 2D parallax camera pans",
    ].join("\n"),
    priceMinor: 34900,
    compareAtMinor: 69900,
    formatLabel: "PSD (Adobe Photoshop)",
    qualityLabel: "4K HD (3840x2160)",
    fileSizeLabel: "Sample Listing",
    itemCountLabel: "Palace Scene",
    thumbnailUrl: "https://sandeepsinghs.netlify.app/images/projects/vidhi-ka-vidhan.png",
    badgeText: "Popular",
    featured: true,
    sortOrder: 5,
  },
  {
    slug: "8-frame-run-cycle-template",
    sku: "VEY-AN01",
    title: "8-Frame Run Cycle Animation Template",
    category: StoreAssetCategory.ANIMATION_ASSET,
    shortDesc: "Clean 8-frame looping run cycle reference & timing sheet for 2D animators.",
    descriptionMd: [
      "## Animation Asset Details",
      "- Classic 8-frame contact-to-passing run cycle loop",
      "- Works as a timing guide or base template for custom characters",
    ].join("\n"),
    priceMinor: 19900,
    compareAtMinor: 39900,
    formatLabel: "FLA / Reference Sheet",
    qualityLabel: "24 FPS Loop",
    fileSizeLabel: "Sample Listing",
    itemCountLabel: "8 Frames",
    thumbnailUrl: "https://sandeepsinghs.netlify.app/images/characters/char-run-cycle.png",
    badgeText: "Starter",
    featured: true,
    sortOrder: 6,
  },
];

async function main() {
  for (const asset of SAMPLE_ASSETS) {
    await prisma.storeAsset.upsert({
      where: { sku: asset.sku },
      update: { ...asset, status: PublishStatus.PUBLISHED },
      create: { ...asset, status: PublishStatus.PUBLISHED },
    });
  }

  await prisma.storeCoupon.upsert({
    where: { code: "LAUNCH20" },
    update: { isActive: true },
    create: {
      code: "LAUNCH20",
      description: "Creator Store Launch — 20% Off with code:",
      discountType: StoreDiscountType.PERCENT,
      discountValue: 20,
      minOrderMinor: 19900,
      isActive: true,
    },
  });

  console.log(`Seeded ${SAMPLE_ASSETS.length} sample store assets + LAUNCH20 coupon.`);
}

main()
  .catch((err) => {
    console.error("Failed to seed store samples:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
