import { CustomerRole, EnrollmentStatus, AcademyStatus, StoreOrderStatus, UserRole } from "@prisma/client";
import { prisma } from "@/lib/db";
import { sanitizeCallbackUrl } from "@/modules/auth/auth.schema";

export interface PostLoginContext {
  userId: string;
  role: UserRole;
  customerRole: CustomerRole | null;
  callbackUrl?: string | null;
}

/**
 * Server-side post-auth destination per docs/Veyomint-Final.md §08.
 */
export async function resolvePostLoginPath(ctx: PostLoginContext): Promise<string> {
  if (ctx.callbackUrl) {
    const safe = sanitizeCallbackUrl(ctx.callbackUrl, "");
    if (safe) {
      return safe;
    }
  }

  if (ctx.role === UserRole.SUPER_ADMIN) {
    return "/super-admin";
  }
  if (ctx.role === UserRole.ACADEMY_ADMIN) {
    return "/academy-admin";
  }

  const [activeEnrollmentCount, activeLicenseCount] = await Promise.all([
    prisma.enrollment.count({
      where: {
        userId: ctx.userId,
        status: EnrollmentStatus.ACTIVE,
        academy: { status: AcademyStatus.ACTIVE },
      },
    }),
    prisma.assetLicense.count({
      where: {
        isRevoked: false,
        order: {
          userId: ctx.userId,
          status: StoreOrderStatus.PAID,
        },
      },
    }),
  ]);

  const hasEnrollments = activeEnrollmentCount > 0;
  const hasLicenses = activeLicenseCount > 0;
  const interest = ctx.customerRole;

  if (hasLicenses && !hasEnrollments) {
    return "/store/account";
  }
  if (hasEnrollments && !hasLicenses) {
    return "/academy/dashboard";
  }
  if (hasLicenses && hasEnrollments) {
    return "/account";
  }

  if (interest === CustomerRole.BOTH || interest === null) {
    return "/account";
  }
  if (interest === CustomerRole.BUYER) {
    return "/store";
  }
  if (interest === CustomerRole.STUDENT) {
    return "/academy";
  }

  return "/account";
}

/** Staff / customer home when no callbackUrl (legacy helper). */
export function getStaffHomePath(role: UserRole): string {
  switch (role) {
    case UserRole.SUPER_ADMIN:
      return "/super-admin";
    case UserRole.ACADEMY_ADMIN:
      return "/academy-admin";
    default:
      return "/account";
  }
}