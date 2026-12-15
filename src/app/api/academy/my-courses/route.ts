import { NextRequest } from "next/server";
import { requireUser } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { getStudentEnrollments } from "@/modules/academy/academy.repo";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const session = await requireUser();
    const enrollments = await getStudentEnrollments(session.user.id);
    return apiOk({ enrollments }, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
