import { AcademyStatus, EnrollmentStatus, UserRole } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ForbiddenError, UnauthorizedError } from "@/lib/http";
import { type AuthenticatedSession, getCurrentSession } from "@/lib/auth/session";

export interface AcademyAdminContext {
  session: AuthenticatedSession;
  academyId: string;
  academy: {
    id: string;
    slug: string;
    name: string;
    status: AcademyStatus;
    logoUrl: string | null;
  };
}

/**
 * @deprecated Use resolvePostLoginPath for customers after login; kept for tests and staff defaults.
 */
export function getRoleHomePath(role: UserRole): string {
  switch (role) {
    case UserRole.SUPER_ADMIN:
      return "/super-admin";
    case UserRole.ACADEMY_ADMIN:
      return "/academy-admin";
    case UserRole.USER:
    default:
      return "/account";
  }
}

/**
 * Ensures the request has a valid, active, unrevoked session.
 */
export async function requireUser(): Promise<AuthenticatedSession> {
  const session = await getCurrentSession();
  if (!session) {
    throw new UnauthorizedError("Please sign in to continue.");
  }
  return session;
}

/**
 * Ensures the authenticated user holds the platform-wide SUPER_ADMIN role.
 */
export async function requireSuperAdmin(): Promise<AuthenticatedSession> {
  const session = await requireUser();
  if (session.user.role !== UserRole.SUPER_ADMIN) {
    throw new ForbiddenError("Super Administrator access is required.");
  }
  return session;
}

/**
 * Backward-compatible alias for platform Super Admin access (`/admin`, `/api/admin/*`).
 */
export async function requireAdmin(): Promise<AuthenticatedSession> {
  return requireSuperAdmin();
}

/**
 * Ensures the authenticated user is an active ACADEMY_ADMIN scoped strictly to their
 * assigned ACTIVE academy (or SUPER_ADMIN inspecting a requested or default academy).
 */
export async function requireAcademyAdmin(
  requestedAcademyId?: string,
): Promise<AcademyAdminContext> {
  const session = await requireUser();

  if (session.user.role === UserRole.SUPER_ADMIN) {
    const academy = requestedAcademyId
      ? await prisma.academy.findUnique({
          where: { id: requestedAcademyId },
          select: { id: true, slug: true, name: true, status: true, logoUrl: true },
        })
      : session.user.academy ??
        (await prisma.academy.findFirst({
          where: { status: AcademyStatus.ACTIVE },
          orderBy: { createdAt: "asc" },
          select: { id: true, slug: true, name: true, status: true, logoUrl: true },
        }));

    if (!academy) {
      throw new ForbiddenError("No academy workspace exists yet.");
    }
    return { session, academyId: academy.id, academy };
  }

  if (session.user.role !== UserRole.ACADEMY_ADMIN) {
    throw new ForbiddenError("Academy administrator access is required.");
  }

  const staffAcademyId = session.user.staffAcademyId;
  const staffAcademy = session.user.staffAcademy;

  if (!staffAcademyId || !staffAcademy) {
    throw new ForbiddenError("Your Academy Admin account is not assigned to an academy.");
  }

  if (requestedAcademyId && requestedAcademyId !== staffAcademyId) {
    throw new ForbiddenError("Cross-academy access is forbidden.");
  }

  if (staffAcademy.status !== AcademyStatus.ACTIVE) {
    throw new ForbiddenError("Your assigned academy is currently suspended or inactive.");
  }

  return {
    session,
    academyId: staffAcademyId,
    academy: staffAcademy,
  };
}

/**
 * Ensures the authenticated user holds an ACTIVE enrollment for `courseId`,
 * or administers that course's academy, or is SUPER_ADMIN.
 */
export async function requireEnrolledStudent(
  courseId: string,
): Promise<AuthenticatedSession> {
  const session = await requireUser();
  if (session.user.role === UserRole.SUPER_ADMIN) {
    return session;
  }

  if (session.user.role === UserRole.ACADEMY_ADMIN) {
    const ownedCourse = await prisma.course.findFirst({
      where: {
        id: courseId,
        academyId: session.user.staffAcademyId ?? "__none__",
      },
      select: { id: true },
    });
    if (!ownedCourse) {
      throw new ForbiddenError("Cross-academy course workspace access is forbidden.");
    }
    return session;
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId: session.user.id,
        courseId,
      },
    },
    select: {
      status: true,
      academy: { select: { status: true } },
    },
  });

  if (
    !enrollment ||
    enrollment.status !== EnrollmentStatus.ACTIVE ||
    enrollment.academy.status !== AcademyStatus.ACTIVE
  ) {
    throw new ForbiddenError("An active enrollment in an active academy is required to access this workspace.");
  }

  return session;
}
