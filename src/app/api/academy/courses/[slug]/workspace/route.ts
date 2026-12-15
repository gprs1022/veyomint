import { NextRequest } from "next/server";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { getEnrolledCourseWorkspace } from "@/modules/academy/academy.repo";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const { slug } = await context.params;
    const workspace = await getEnrolledCourseWorkspace(slug);
    return apiOk(workspace, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
