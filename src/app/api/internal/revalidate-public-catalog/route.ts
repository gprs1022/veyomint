import { NextRequest } from "next/server";
import { z } from "zod";
import {
  apiOk,
  handleApiError,
  PRIVATE_NO_STORE_HEADERS,
  UnauthorizedError,
} from "@/lib/http";
import { verifyCronBearerHeader } from "@/modules/cms/outbox.service";
import {
  invalidateAcademyCourseCatalog,
  invalidateStoreCatalog,
} from "@/modules/admin/admin.service";

export const dynamic = "force-dynamic";

const bodySchema = z.object({
  academyCourseSlug: z.string().trim().min(1).optional(),
  storeAssetSlug: z.string().trim().min(1).optional(),
});

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const authorized = verifyCronBearerHeader(
      req.headers.get("authorization"),
      process.env.CRON_SECRET,
    );
    if (!authorized) {
      throw new UnauthorizedError("Invalid worker authorization.");
    }

    const body = bodySchema.parse(await req.json());
    if (body.academyCourseSlug) {
      invalidateAcademyCourseCatalog(body.academyCourseSlug);
    }
    if (body.storeAssetSlug) {
      invalidateStoreCatalog(body.storeAssetSlug);
    }

    return apiOk(
      {
        revalidated: {
          academyCourseSlug: body.academyCourseSlug ?? null,
          storeAssetSlug: body.storeAssetSlug ?? null,
        },
      },
      { headers: PRIVATE_NO_STORE_HEADERS },
    );
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}