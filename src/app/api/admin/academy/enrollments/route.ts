import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import {
  manualEnrollmentSchema,
  paginationQuerySchema,
} from "@/modules/admin/admin.schema";
import { setManualEnrollment } from "@/modules/admin/admin.service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    await requireAdmin();
    const { limit } = paginationQuerySchema.parse({
      limit: req.nextUrl.searchParams.get("limit") ?? 30,
    });

    const [enrollments, orders] = await Promise.all([
      prisma.enrollment.findMany({
        orderBy: { enrolledAt: "desc" },
        take: limit,
        select: {
          id: true,
          status: true,
          source: true,
          enrolledAt: true,
          revokedReason: true,
          user: { select: { name: true, email: true } },
          course: { select: { id: true, title: true, slug: true } },
        },
      }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: limit,
        select: {
          id: true,
          receiptNumber: true,
          courseTitleSnapshot: true,
          totalAmountMinor: true,
          currency: true,
          status: true,
          createdAt: true,
          user: { select: { email: true } },
        },
      }),
    ]);

    return apiOk({ enrollments, orders }, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    const input = manualEnrollmentSchema.parse(body);

    const enrollment = await setManualEnrollment({
      actorId: admin.user.id,
      ...input,
    });

    return apiOk({ enrollment }, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
