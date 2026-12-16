import { randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS, ValidationError } from "@/lib/http";
import { recordAdminAudit } from "@/modules/admin/admin.service";

export const dynamic = "force-dynamic";

const MAX_UPLOAD_BYTES = 512 * 1024; // 512 KB

function detectImageMime(buf: Uint8Array): "image/png" | "image/jpeg" | "image/webp" | null {
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "image/png";
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    buf.length >= 12 &&
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const admin = await requireAdmin();
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      throw new ValidationError("Please attach an image file under the 'file' field.");
    }

    if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
      throw new ValidationError("Image size must be between 1 byte and 512 KB.");
    }

    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    const mimeType = detectImageMime(bytes);
    if (!mimeType) {
      throw new ValidationError("Only PNG, JPEG, and WebP images are allowed.");
    }

    const ext = mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : "jpg";
    const sanitizedBase = (file.name || "avatar")
      .toLowerCase()
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "asset";

    const slug = `${sanitizedBase}-${randomUUID().slice(0, 8)}.${ext}`;

    const created = await prisma.$transaction(async (tx) => {
      const asset = await tx.mediaAsset.create({
        data: {
          slug,
          filename: file.name.slice(0, 120) || slug,
          mimeType,
          bytes: Buffer.from(bytes),
          byteSize: bytes.length,
          createdById: admin.user.id,
        },
        select: {
          id: true,
          slug: true,
          filename: true,
          mimeType: true,
          byteSize: true,
        },
      });

      await recordAdminAudit(tx, {
        actorId: admin.user.id,
        action: "MEDIA_ASSET_UPLOADED",
        targetType: "media_asset",
        targetId: asset.id,
        metadata: { slug: asset.slug, byteSize: asset.byteSize, mimeType: asset.mimeType },
      });

      return asset;
    });

    return apiOk(
      {
        ...created,
        url: `/api/media/${created.slug}`,
      },
      { status: 201, headers: PRIVATE_NO_STORE_HEADERS },
    );
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
