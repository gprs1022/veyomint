import { NextRequest } from "next/server";
import { requireUser } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { prisma } from "@/lib/db";
import { updateAccountProfileSchema } from "@/modules/account/profile.schema";
import { updateAccountProfile } from "@/modules/account/profile.service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const session = await requireUser();
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: session.user.id },
      select: {
        name: true,
        email: true,
        phone: true,
        username: true,
        avatarUrl: true,
        bio: true,
        country: true,
        companyName: true,
        socialLinksJson: true,
        role: true,
        customerRole: true,
      },
    });
    return apiOk({ user }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}

export async function PATCH(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const session = await requireUser();
    const body = await req.json();
    const input = updateAccountProfileSchema.parse(body);
    const user = await updateAccountProfile(session.user.id, input);
    return apiOk({ user }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}