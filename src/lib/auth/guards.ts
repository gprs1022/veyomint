import { EnrollmentStatus, UserRole } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ForbiddenError, UnauthorizedError } from "@/lib/http";
import { type AuthenticatedSession, getCurrentSession } from "@/lib/auth/session";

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
 * Ensures the authenticated user has the ADMIN role.
 */
export async function requireAdmin(): Promise<AuthenticatedSession> {
  const session = await requireUser();
  if (session.user.role !== UserRole.ADMIN) {
    throw new ForbiddenError("Administrator access is required.");
  }
  return session;
}

/**
 * Ensures the authenticated user holds an ACTIVE enrollment for `courseId` (or is ADMIN).
 */
export async function requireEnrolledStudent(
  courseId: string,
): Promise<AuthenticatedSession> {
  const session = await requireUser();
  if (session.user.role === UserRole.ADMIN) {
    return session;
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId: session.user.id,
        courseId,
      },
    },
    select: { status: true },
  });

  if (!enrollment || enrollment.status !== EnrollmentStatus.ACTIVE) {
    throw new ForbiddenError("An active enrollment is required to access this course workspace.");
  }

  return session;
}
