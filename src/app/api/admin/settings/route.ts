import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { updateSiteSettingSchema } from "@/modules/admin/admin.schema";
import { invalidateCacheTags, recordAdminAudit } from "@/modules/admin/admin.service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    await requireAdmin();
    const items = await prisma.siteSetting.findMany({
      orderBy: { key: "asc" },
      take: 20,
    });
    return apiOk({ items }, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}

export async function PUT(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    const input = updateSiteSettingSchema.parse(body);

    const item = await prisma.$transaction(async (tx) => {
      const updated = await tx.siteSetting.upsert({
        where: { key: input.key },
        update: {
          value: input.value as Prisma.InputJsonValue,
          updatedById: admin.user.id,
        },
        create: {
          key: input.key,
          value: input.value as Prisma.InputJsonValue,
          updatedById: admin.user.id,
        },
      });
      await recordAdminAudit(tx, {
        actorId: admin.user.id,
        action: "SITE_SETTING_UPDATED",
        targetType: "site_setting",
        targetId: input.key,
      });
      return updated;
    });

    invalidateCacheTags(["cms:settings", "cms:home", "cms:marketing"], [
      "/",
      "/services/technology",
      "/services/creative",
    ]);
    return apiOk({ item }, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
