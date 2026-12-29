import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS, ValidationError } from "@/lib/http";
import { buildMediaSlug, detectImageMime, MAX_PUBLIC_AVATAR_BYTES } from "@/lib/media-image";
import { getImageKitServerConfig } from "@/lib/imagekit/config";
import {
  uploadImageToImageKit,
  validateImageUploadBytes,
} from "@/lib/imagekit/image-upload.server";
import { MAX_IMAGEKIT_UPLOAD_BYTES } from "@/lib/imagekit/image-validation";
import { recordAdminAudit } from "@/modules/admin/admin.service";

export const dynamic = "force-dynamic";

const ALLOWED_ADMIN_FOLDERS: Record<string, string> = {
  team: "veyomint/company/team",
  testimonials: "veyomint/company/testimonials",
  courses: "veyomint/academy/thumbnails",
  products: "veyomint/store/products",
  portfolio: "veyomint/creative/portfolio",
  blog: "veyomint/blog/thumbnails",
  banners: "veyomint/home/banners",
  shared: "veyomint/shared/marketing",
};

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const admin = await requireAdmin();
    const formData = await req.formData();
    const file = formData.get("file");
    const folderKeyRaw = String(formData.get("folder") ?? "shared").toLowerCase().trim();
    const folder = ALLOWED_ADMIN_FOLDERS[folderKeyRaw] ?? ALLOWED_ADMIN_FOLDERS.shared!;

    if (!(file instanceof File)) {
      throw new ValidationError("Please attach an image file under the 'file' field.");
    }

    const ikConfig = getImageKitServerConfig();
    const maxBytes = ikConfig.enabled && ikConfig.hasPrivateKey ? MAX_IMAGEKIT_UPLOAD_BYTES : MAX_PUBLIC_AVATAR_BYTES;

    if (file.size <= 0 || file.size > maxBytes) {
      throw new ValidationError(
        ikConfig.enabled && ikConfig.hasPrivateKey
          ? "Image size must be between 1 byte and 4 MB."
          : "Image size must be between 1 byte and 512 KB.",
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    // Preferred path: upload directly to ImageKit when enabled & configured.
    if (ikConfig.enabled && ikConfig.hasPrivateKey) {
      let validated;
      try {
        validated = validateImageUploadBytes(bytes);
      } catch (err) {
        throw new ValidationError(err instanceof Error ? err.message : "Invalid image file.");
      }

      const uploaded = await uploadImageToImageKit({
        bytes,
        filename: file.name || `asset.${validated.ext}`,
        folder,
        tags: ["admin-upload", folderKeyRaw],
        useUniqueFileName: true,
      });

      await prisma.$transaction(async (tx) => {
        await recordAdminAudit(tx, {
          actorId: admin.user.id,
          action: "IMAGEKIT_ASSET_UPLOADED",
          targetType: "imagekit_asset",
          targetId: uploaded.fileId,
          metadata: {
            filePath: uploaded.filePath,
            size: uploaded.size,
            mimeType: uploaded.mimeType,
            width: uploaded.width,
            height: uploaded.height,
          },
        });
      });

      return apiOk(
        {
          id: uploaded.fileId,
          fileId: uploaded.fileId,
          filePath: uploaded.filePath,
          filename: uploaded.name,
          mimeType: uploaded.mimeType,
          byteSize: uploaded.size,
          width: uploaded.width,
          height: uploaded.height,
          url: uploaded.url,
          provider: "imagekit",
        },
        { status: 201, headers: PRIVATE_NO_STORE_HEADERS },
      );
    }

    // Fallback path: store small PNG/JPEG/WebP images in PostgreSQL MediaAsset (preserves existing behavior).
    const mimeType = detectImageMime(bytes);
    if (!mimeType) {
      throw new ValidationError("Only PNG, JPEG, and WebP images are allowed.");
    }

    const ext = mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : "jpg";
    const slug = buildMediaSlug(file.name || "asset", ext);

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
        provider: "database",
      },
      { status: 201, headers: PRIVATE_NO_STORE_HEADERS },
    );
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
