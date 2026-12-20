import { cookies } from "next/headers";
import type { AcademyStatus, CustomerRole, UserRole } from "@prisma/client";
import { prisma } from "@/lib/db";
import { generateOpaqueToken, sha256Hex } from "@/lib/crypto";

export const SESSION_COOKIE_NAME = "veyomint_session";
const SESSION_TTL_DAYS = 30;
export const SESSION_MAX_AGE_SECONDS = SESSION_TTL_DAYS * 24 * 60 * 60;

export interface AuthenticatedSession {
  sessionId: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    customerRole: CustomerRole | null;
    academyId: string | null;
    staffAcademyId: string | null;
    academy: {
      id: string;
      slug: string;
      name: string;
      status: AcademyStatus;
      logoUrl: string | null;
    } | null;
    staffAcademy: {
      id: string;
      slug: string;
      name: string;
      status: AcademyStatus;
      logoUrl: string | null;
    } | null;
    isActive: boolean;
    emailVerifiedAt: Date | null;
  };
}

export function buildSessionCookieOptions(expiresAt: Date) {
  const cookieDomain = process.env.AUTH_COOKIE_DOMAIN?.trim();
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    expires: expiresAt,
    ...(cookieDomain ? { domain: cookieDomain } : {}),
  };
}

/**
 * Creates a revocable PostgreSQL session record and returns the raw cookie token.
 */
export async function createSession(
  userId: string,
  meta?: { userAgent?: string | null; ipAddress?: string | null },
): Promise<{ rawToken: string; expiresAt: Date }> {
  const { rawToken, tokenHash } = generateOpaqueToken(32);
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);

  await prisma.session.create({
    data: {
      userId,
      tokenHash,
      userAgent: meta?.userAgent?.slice(0, 300) ?? null,
      ipAddress: meta?.ipAddress ?? null,
      expiresAt,
    },
  });

  return { rawToken, expiresAt };
}

/**
 * Resolves the current authenticated user from the `veyomint_session` cookie.
 * Returns null if cookie is missing, expired, revoked, or user is inactive.
 */
export async function getCurrentSession(): Promise<AuthenticatedSession | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) {
    return null;
  }

  const tokenHash = sha256Hex(rawToken);
  const now = new Date();

  const record = await prisma.session.findUnique({
    where: { tokenHash },
    select: {
      id: true,
      expiresAt: true,
      revokedAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          customerRole: true,
          academyId: true,
          staffAcademyId: true,
          academy: {
            select: {
              id: true,
              slug: true,
              name: true,
              status: true,
              logoUrl: true,
            },
          },
          staffAcademy: {
            select: {
              id: true,
              slug: true,
              name: true,
              status: true,
              logoUrl: true,
            },
          },
          isActive: true,
          emailVerifiedAt: true,
        },
      },
    },
  });

  if (!record || record.revokedAt !== null || record.expiresAt <= now || !record.user.isActive) {
    return null;
  }

  return {
    sessionId: record.id,
    user: record.user,
  };
}

/**
 * Revokes a single session using its raw cookie token.
 */
export async function revokeSessionByRawToken(rawToken: string): Promise<void> {
  const tokenHash = sha256Hex(rawToken);
  await prisma.session.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

/**
 * Revokes all active sessions for a user (used on password reset or suspension).
 */
export async function revokeAllUserSessions(userId: string): Promise<void> {
  await prisma.session.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
