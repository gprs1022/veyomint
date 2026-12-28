import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { apiOk, getClientIp, handleApiError, PRIVATE_NO_STORE_HEADERS, ValidationError } from "@/lib/http";
import { buildMediaSlug, detectImageMime, MAX_PUBLIC_AVATAR_BYTES } from "@/lib/media-image";
import { enforceRateLimit } from "@/lib/rate-limit";
import { getCurrentSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    enforceRateLimit({
      key: `store:creator-avatar:${getClientIp(req)}`,
      limit: 10,
      windowMs: 10 * 60_000,
    });

    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      throw new ValidationError("Attach a profile photo as 'file'.");
    }
    if (file.size <= 0 || file.size > MAX_PUBLIC_AVATAR_BYTES) {
      throw new ValidationError("Profile photo must be between 1 byte and 512 KB.");
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const mimeType = detectImageMime(bytes);
    if (!mimeType) {
      throw new ValidationError("Only PNG, JPEG, and WebP profile photos are allowed.");
    }

    const ext = mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : "jpg";
    const slug = buildMediaSlug(file.name || "creator-avatar", ext);
    const session = await getCurrentSession();

    const asset = await prisma.mediaAsset.create({
      data: {
        slug,
        filename: (file.name || slug).slice(0, 120),
        mimeType,
        bytes: Buffer.from(bytes),
        byteSize: bytes.length,
        createdById: session?.user.id ?? null,
      },
      select: { slug: true },
    });

    return apiOk(
      { slug: asset.slug, url: `/api/media/${asset.slug}` },
      { status: 201, headers: PRIVATE_NO_STORE_HEADERS },
    );
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}