import { NextRequest } from "next/server";
import { requireUser } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { applyCapabilitySchema } from "@/modules/account/capabilities.schema";
import { applyForCapability } from "@/modules/account/capabilities.service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const session = await requireUser();
    const body = await req.json();
    const input = applyCapabilitySchema.parse(body);
    const application = await applyForCapability(
      session.user.id,
      input.capability,
      input.payload ?? {},
    );
    return apiOk({ application }, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}