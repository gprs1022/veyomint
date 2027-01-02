import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { invalidateStoreCatalog } from "@/modules/admin/admin.service";
import { getAdminStoreWorkspaceData } from "@/modules/store/store.repo";
import {
  adminCreateCouponSchema,
  adminCreateScriptWriterSchema,
  adminCreateStoreAssetSchema,
  adminCreateVoiceArtistSchema,
} from "@/modules/store/store.schema";

export const dynamic = "force-dynamic";

const mutationSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("CREATE_ASSET"), data: adminCreateStoreAssetSchema }),
  z.object({ action: z.literal("DELETE_ASSET"), id: z.string().uuid() }),
  z.object({ action: z.literal("CREATE_COUPON"), data: adminCreateCouponSchema }),
  z.object({ action: z.literal("TOGGLE_COUPON"), id: z.string().uuid(), isActive: z.boolean() }),
  z.object({ action: z.literal("TOGGLE_LICENSE"), id: z.string().uuid(), isRevoked: z.boolean() }),
  z.object({ action: z.literal("CREATE_VOICE_ARTIST"), data: adminCreateVoiceArtistSchema }),
  z.object({ action: z.literal("DELETE_VOICE_ARTIST"), id: z.string().uuid() }),
  z.object({ action: z.literal("CREATE_SCRIPT_WRITER"), data: adminCreateScriptWriterSchema }),
  z.object({ action: z.literal("DELETE_SCRIPT_WRITER"), id: z.string().uuid() }),
]);

export async function GET(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    await requireSuperAdmin();
    const data = await getAdminStoreWorkspaceData();
    return apiOk(data, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    await requireSuperAdmin();
    const body = await req.json();
    const payload = mutationSchema.parse(body);

    switch (payload.action) {
      case "CREATE_ASSET": {
        const asset = await prisma.storeAsset.create({
          data: {
            ...payload.data,
            compareAtMinor: payload.data.compareAtMinor ?? null,
            previewGifUrl: payload.data.previewGifUrl || null,
            downloadUrlOrKey: payload.data.downloadUrlOrKey || null,
            badgeText: payload.data.badgeText || null,
          },
        });
        invalidateStoreCatalog(asset.slug);
        return apiOk(asset, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
      }
      case "DELETE_ASSET": {
        const existing = await prisma.storeAsset.findUnique({
          where: { id: payload.id },
          select: { slug: true },
        });
        await prisma.storeAsset.delete({ where: { id: payload.id } });
        if (existing?.slug) {
          invalidateStoreCatalog(existing.slug);
        }
        return apiOk({ deleted: true }, { headers: PRIVATE_NO_STORE_HEADERS });
      }
      case "CREATE_COUPON": {
        const coupon = await prisma.storeCoupon.create({
          data: {
            ...payload.data,
            maxUses: payload.data.maxUses ?? null,
            expiresAt: payload.data.expiresAt ? new Date(payload.data.expiresAt) : null,
          },
        });
        return apiOk(coupon, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
      }
      case "TOGGLE_COUPON": {
        const coupon = await prisma.storeCoupon.update({
          where: { id: payload.id },
          data: { isActive: payload.isActive },
        });
        return apiOk(coupon, { headers: PRIVATE_NO_STORE_HEADERS });
      }
      case "TOGGLE_LICENSE": {
        const license = await prisma.assetLicense.update({
          where: { id: payload.id },
          data: { isRevoked: payload.isRevoked },
        });
        return apiOk(license, { headers: PRIVATE_NO_STORE_HEADERS });
      }
      case "CREATE_VOICE_ARTIST": {
        const artist = await prisma.voiceArtist.create({
          data: {
            slug: payload.data.slug,
            name: payload.data.name,
            gender: payload.data.gender,
            languagesJson: payload.data.languages,
            stylesJson: payload.data.styles,
            ratePerMinMinor: payload.data.ratePerMinMinor,
            avatarUrl: payload.data.avatarUrl || null,
            sampleAudioUrl: payload.data.sampleAudioUrl || null,
            goodFor: payload.data.goodFor,
            isActive: payload.data.isActive,
          },
        });
        return apiOk(artist, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
      }
      case "DELETE_VOICE_ARTIST": {
        await prisma.voiceArtist.delete({ where: { id: payload.id } });
        return apiOk({ deleted: true }, { headers: PRIVATE_NO_STORE_HEADERS });
      }
      case "CREATE_SCRIPT_WRITER": {
        const writer = await prisma.scriptWriter.create({
          data: {
            slug: payload.data.slug,
            name: payload.data.name,
            category: payload.data.category,
            ratePerScriptMinor: payload.data.ratePerScriptMinor,
            wordCountLabel: payload.data.wordCountLabel,
            summary: payload.data.summary,
            avatarUrl: payload.data.avatarUrl || null,
            highlightsJson: payload.data.highlights,
            samplePagesJson: payload.data.samplePages,
            couponTag: payload.data.couponTag || null,
            isActive: payload.data.isActive,
          },
        });
        return apiOk(writer, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
      }
      case "DELETE_SCRIPT_WRITER": {
        await prisma.scriptWriter.delete({ where: { id: payload.id } });
        return apiOk({ deleted: true }, { headers: PRIVATE_NO_STORE_HEADERS });
      }
    }
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
