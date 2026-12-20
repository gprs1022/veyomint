import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/guards";
import { ForbiddenError, handleApiError, NotFoundError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import { toSafeExternalUrl } from "@/lib/url";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ licenseId: string }> },
) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const session = await requireUser();
    const { licenseId } = await context.params;

    const license = await prisma.assetLicense.findUnique({
      where: { id: licenseId },
      include: { asset: true, order: true },
    });
    if (!license) throw new NotFoundError("License not found.");

    const isOwner =
      license.buyerEmail.toLowerCase() === session.user.email.toLowerCase() ||
      license.order.userId === session.user.id;
    if (!isOwner && session.user.role !== "SUPER_ADMIN") {
      throw new ForbiddenError("You do not have permission to download this asset.");
    }
    if (license.isRevoked || license.order.status !== "PAID") {
      throw new ForbiddenError("This license is no longer active.");
    }
    const targetUrl = toSafeExternalUrl(license.asset.downloadUrlOrKey);
    if (!targetUrl) {
      throw new NotFoundError("Asset download file is being prepared. Contact support with your license code.");
    }

    const consumed = await prisma.$executeRaw`
      UPDATE asset_licenses
      SET download_count = download_count + 1
      WHERE id = ${license.id}::uuid
        AND is_revoked = false
        AND download_count < max_downloads
    `;
    if (consumed < 1) {
      throw new ForbiddenError("Download limit reached or license inactive.");
    }

    return NextResponse.redirect(targetUrl, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
