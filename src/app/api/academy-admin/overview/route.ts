import { NextRequest } from "next/server";
import { requireAcademyAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { updateMyAcademyProfileSchema } from "@/modules/academy/academy.schema";
import {
  getAcademyAdminWorkspaceData,
  updateMyAcademyProfile,
} from "@/modules/academy/academy-admin.service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const requestedAcademyId = req.nextUrl.searchParams.get("academyId") ?? undefined;
    const ctx = await requireAcademyAdmin(requestedAcademyId);
    const data = await getAcademyAdminWorkspaceData(ctx.academyId);
    return apiOk(data, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}

export async function PATCH(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const ctx = await requireAcademyAdmin();
    const input = updateMyAcademyProfileSchema.parse(await req.json());
    const academy = await updateMyAcademyProfile(ctx.session.user.id, ctx.academyId, input);
    return apiOk({ academy }, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
