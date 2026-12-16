import { NextRequest } from "next/server";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { createAcademySchema } from "@/modules/academy/academy.schema";
import { createAcademyBySuperAdmin } from "@/modules/academy/super-admin.service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const admin = await requireSuperAdmin();
    const input = createAcademySchema.parse(await req.json());
    const academy = await createAcademyBySuperAdmin(admin.user.id, input);
    return apiOk({ academy }, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
