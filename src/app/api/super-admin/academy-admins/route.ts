import { NextRequest } from "next/server";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { createAcademyAdminSchema } from "@/modules/academy/academy.schema";
import { createAcademyAdminAccount } from "@/modules/academy/super-admin.service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const admin = await requireSuperAdmin();
    const input = createAcademyAdminSchema.parse(await req.json());
    const academyAdmin = await createAcademyAdminAccount(admin.user.id, input);
    return apiOk({ academyAdmin }, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
