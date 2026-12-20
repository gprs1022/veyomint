import { NextRequest } from "next/server";
import {
  apiOk,
  handleApiError,
  PRIVATE_NO_STORE_HEADERS,
} from "@/lib/http";
import { requireUser } from "@/lib/auth/guards";
import { updateInterestsSchema } from "@/modules/auth/auth.schema";
import { updateUserInterests } from "@/modules/auth/auth.service";

export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const session = await requireUser();
    const body = await req.json();
    const input = updateInterestsSchema.parse(body);
    const updated = await updateUserInterests(session.user.id, input.customerRole);
    return apiOk(
      { customerRole: updated.customerRole },
      { headers: PRIVATE_NO_STORE_HEADERS },
    );
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}