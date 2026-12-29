import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS, ValidationError } from "@/lib/http";
import { getImageKitServerConfig } from "@/lib/imagekit/config";
import { createImageKitUploadAuth } from "@/lib/imagekit/image-upload.server";

export const dynamic = "force-dynamic";

const ALLOWED_FOLDERS: Record<string, string> = {
  team: "veyomint/company/team",
  testimonials: "veyomint/company/testimonials",
  courses: "veyomint/academy/thumbnails",
  products: "veyomint/store/products",
  portfolio: "veyomint/creative/portfolio",
  blog: "veyomint/blog/thumbnails",
  banners: "veyomint/home/banners",
  shared: "veyomint/shared/marketing",
};

/**
 * Returns short-lived HMAC-SHA1 upload authentication parameters for authorized admins.
 * Never exposes IMAGEKIT_PRIVATE_KEY.
 */
export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    await requireAdmin();

    const config = getImageKitServerConfig();
    if (!config.hasPrivateKey || !config.enabled) {
      return apiOk(
        {
          enabled: false,
          reason: "ImageKit direct uploads are not enabled or credentials are missing.",
        },
        { status: 200, headers: PRIVATE_NO_STORE_HEADERS },
      );
    }

    let folderKey = "shared";
    try {
      const body = (await req.json()) as { folder?: unknown };
      if (typeof body?.folder === "string") {
        folderKey = body.folder.toLowerCase().trim();
      }
    } catch {
      // Allow empty body and default to shared folder.
    }

    const folder = ALLOWED_FOLDERS[folderKey];
    if (!folder) {
      throw new ValidationError("Invalid ImageKit upload folder.");
    }

    const auth = createImageKitUploadAuth(folder);
    return apiOk(
      {
        enabled: true,
        ...auth,
      },
      { status: 200, headers: PRIVATE_NO_STORE_HEADERS },
    );
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
