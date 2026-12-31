import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, NotFoundError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { prisma } from "@/lib/db";
import { getUserAuditHistoryForSuperAdmin } from "@/modules/account/super-admin-users.service";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    await requireSuperAdmin();
    const { id } = await ctx.params;
    const userId = z.string().uuid().parse(id);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        customerRole: true,
        isActive: true,
        emailVerifiedAt: true,
        createdAt: true,
        updatedAt: true,
        staffAcademyId: true,
        staffAcademy: { select: { id: true, name: true, slug: true } },
        capabilities: {
          select: {
            capability: true,
            status: true,
            rejectionReason: true,
            activatedAt: true,
          },
        },
        roleApplications: {
          orderBy: { createdAt: "desc" },
          take: 10,
          select: {
            id: true,
            capability: true,
            status: true,
            rejectionReason: true,
            createdAt: true,
          },
        },
      },
    });
    if (!user) {
      throw new NotFoundError("User not found.");
    }
    const auditHistory = await getUserAuditHistoryForSuperAdmin(userId);
    return apiOk(
      { user: { ...user, auditHistory } },
      { headers: PRIVATE_NO_STORE_HEADERS },
    );
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}