import { CreatorApplicationStatus } from "@prisma/client";
import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/guards";
import { prisma } from "@/lib/db";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    await requireAdmin();
    const statusParam = req.nextUrl.searchParams.get("status");
    const status =
      statusParam === "PUBLISHED" || statusParam === "REJECTED"
        ? (statusParam as CreatorApplicationStatus)
        : CreatorApplicationStatus.PENDING;

    const rows = await prisma.creatorApplication.findMany({
      where: { status },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 50,
      select: {
        id: true,
        roleType: true,
        status: true,
        name: true,
        email: true,
        phone: true,
        languages: true,
        stylesOrGenres: true,
        expectedRate: true,
        sampleUrl: true,
        portfolioUrl: true,
        bio: true,
        avatarMediaSlug: true,
        createdAt: true,
        reviewedAt: true,
        voiceArtistId: true,
        scriptWriterId: true,
      },
    });

    return apiOk({ applications: rows }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}