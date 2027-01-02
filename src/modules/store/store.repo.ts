import { PublishStatus, StoreAssetCategory } from "@prisma/client";
import { prisma } from "@/lib/db";

function hasDb() {
  return Boolean(process.env.DATABASE_URL);
}

export async function listPublishedStoreAssets(options?: {
  category?: StoreAssetCategory;
  search?: string;
  featuredOnly?: boolean;
  sort?: "recommended" | "latest" | "price-asc" | "price-desc" | "rating";
  take?: number;
}) {
  if (!hasDb()) return [];
  const search = options?.search?.trim();

  const orderBy =
    options?.sort === "latest"
      ? [{ createdAt: "desc" as const }]
      : options?.sort === "price-asc"
        ? [{ priceMinor: "asc" as const }]
        : options?.sort === "price-desc"
          ? [{ priceMinor: "desc" as const }]
          : options?.sort === "rating"
            ? [{ ratingAvg: "desc" as const }, { reviewCount: "desc" as const }]
            : [{ featured: "desc" as const }, { sortOrder: "asc" as const }, { createdAt: "desc" as const }];

  return prisma.storeAsset.findMany({
    where: {
      status: PublishStatus.PUBLISHED,
      ...(options?.category ? { category: options.category } : {}),
      ...(options?.featuredOnly ? { featured: true } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" } },
              { shortDesc: { contains: search, mode: "insensitive" } },
              { sku: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy,
    take: options?.take ?? 48,
    select: {
      id: true,
      slug: true,
      sku: true,
      title: true,
      category: true,
      shortDesc: true,
      priceMinor: true,
      compareAtMinor: true,
      currency: true,
      formatLabel: true,
      qualityLabel: true,
      fileSizeLabel: true,
      itemCountLabel: true,
      thumbnailUrl: true,
      previewGifUrl: true,
      badgeText: true,
      featured: true,
      ratingAvg: true,
      reviewCount: true,
    },
  });
}

export async function getPublishedStoreAssetBySlug(slug: string) {
  if (!hasDb()) return null;
  return prisma.storeAsset.findFirst({
    where: { slug, status: PublishStatus.PUBLISHED },
    select: {
      id: true,
      slug: true,
      sku: true,
      title: true,
      category: true,
      shortDesc: true,
      descriptionMd: true,
      priceMinor: true,
      compareAtMinor: true,
      currency: true,
      formatLabel: true,
      qualityLabel: true,
      fileSizeLabel: true,
      itemCountLabel: true,
      thumbnailUrl: true,
      previewGifUrl: true,
      galleryJson: true,
      maxDownloads: true,
      badgeText: true,
      featured: true,
      ratingAvg: true,
      reviewCount: true,
      reviews: {
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
        take: 20,
        select: {
          id: true,
          reviewerName: true,
          rating: true,
          comment: true,
          verified: true,
          createdAt: true,
        },
      },
    },
  });
}

export async function getStoreCategoryCounts() {
  if (!hasDb()) return [];
  const rows = await prisma.storeAsset.groupBy({
    by: ["category"],
    where: { status: PublishStatus.PUBLISHED },
    _count: { id: true },
  });
  return rows.map((r) => ({ category: r.category, count: r._count.id }));
}

export async function getActiveStoreCoupon(code: string) {
  if (!hasDb()) return null;
  return prisma.storeCoupon.findFirst({
    where: {
      code: code.trim().toUpperCase(),
      isActive: true,
    },
  });
}

export async function getActivePromoBannerCoupon() {
  if (!hasDb()) return null;
  return prisma.storeCoupon.findFirst({
    where: {
      isActive: true,
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    },
    orderBy: { createdAt: "desc" },
    select: {
      code: true,
      description: true,
      discountType: true,
      discountValue: true,
    },
  });
}

export async function listActiveVoiceArtists() {
  if (!hasDb()) return [];
  return prisma.voiceArtist.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    take: 60,
  });
}

export async function listActiveScriptWriters() {
  if (!hasDb()) return [];
  return prisma.scriptWriter.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    take: 60,
  });
}

export async function getBuyerStoreOrders(email: string, userId?: string) {
  if (!hasDb()) return [];
  const emailNorm = email.toLowerCase();
  return prisma.storeOrder.findMany({
    where: userId
      ? { OR: [{ buyerEmail: emailNorm }, { userId }] }
      : { buyerEmail: emailNorm },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      orderNumber: true,
      totalAmountMinor: true,
      currency: true,
      status: true,
      paidAt: true,
      createdAt: true,
      items: { select: { titleSnapshot: true } },
    },
  });
}

export async function getBuyerStoreLicenses(email: string, userId?: string) {
  if (!hasDb()) return [];
  return prisma.assetLicense.findMany({
    where: userId
      ? { OR: [{ buyerEmail: email.toLowerCase() }, { order: { userId } }] }
      : { buyerEmail: email.toLowerCase() },
    orderBy: { issuedAt: "desc" },
    take: 50,
    select: {
      id: true,
      licenseCode: true,
      buyerName: true,
      buyerEmail: true,
      downloadCount: true,
      maxDownloads: true,
      isRevoked: true,
      issuedAt: true,
      asset: {
        select: {
          id: true,
          slug: true,
          sku: true,
          title: true,
          formatLabel: true,
          thumbnailUrl: true,
          downloadUrlOrKey: true,
        },
      },
      order: {
        select: {
          orderNumber: true,
          totalAmountMinor: true,
          currency: true,
          status: true,
          paidAt: true,
        },
      },
    },
  });
}

export async function getAdminStoreWorkspaceData() {
  if (!hasDb()) {
    return {
      assets: [],
      coupons: [],
      orders: [],
      licenses: [],
      voiceArtists: [],
      scriptWriters: [],
      metrics: { assetCount: 0, orderCount: 0, revenueMinor: 0, licenseCount: 0 },
    };
  }
  const [assets, coupons, orders, licenses, voiceArtists, scriptWriters, paidAgg] = await Promise.all([
    prisma.storeAsset.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], take: 100 }),
    prisma.storeCoupon.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.storeOrder.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { items: true },
    }),
    prisma.assetLicense.findMany({
      orderBy: { issuedAt: "desc" },
      take: 60,
      include: { asset: { select: { title: true, sku: true } } },
    }),
    prisma.voiceArtist.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], take: 50 }),
    prisma.scriptWriter.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], take: 50 }),
    prisma.storeOrder.aggregate({
      where: { status: "PAID" },
      _sum: { totalAmountMinor: true },
    }),
  ]);

  return {
    assets,
    coupons,
    orders,
    licenses,
    voiceArtists,
    scriptWriters,
    metrics: {
      assetCount: assets.length,
      orderCount: orders.filter((o) => o.status === "PAID").length,
      revenueMinor: paidAgg._sum.totalAmountMinor ?? 0,
      licenseCount: licenses.length,
    },
  };
}
