import { NextRequest } from "next/server";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { createAnnouncementSchema } from "@/modules/academy/academy.schema";
import { createPlatformAnnouncement } from "@/modules/academy/super-admin.service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const admin = await requireSuperAdmin();
    const input = createAnnouncementSchema.parse(await req.json());
    const announcement = await createPlatformAnnouncement(admin.user.id, input);
    return apiOk({ announcement }, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
