import { CustomerRole, Prisma, TokenPurpose, UserRole } from "@prisma/client";
import { prisma } from "@/lib/db";
import { generateOpaqueToken, hashPassword, sha256Hex, verifyPassword } from "@/lib/crypto";
import {
  AppError,
  ConflictError,
  ForbiddenError,
  UnauthorizedError,
  ValidationError,
} from "@/lib/http";
import { createSession } from "@/lib/auth/session";
import { tryDispatchOutboxJobNow } from "@/modules/cms/outbox.service";
import {
  type LoginInput,
  type RegisterInput,
  sanitizeCallbackUrl,
} from "@/modules/auth/auth.schema";
import { ensureSignupCapabilities } from "@/modules/account/capabilities.service";

const DUMMY_SCRYPT_HASH =
  "scrypt$00000000000000000000000000000000$" + "0".repeat(128);
const EMAIL_VERIFY_TTL_MS = 24 * 60 * 60 * 1000;

export interface RequestMeta {
  userAgent?: string | null;
  ipAddress?: string | null;
}

/**
 * Registers a new USER account (interest in customerRole only), verification email, no session.
 */
export async function registerUser(input: RegisterInput) {
  const passwordHash = await hashPassword(input.password);
  const { rawToken: verifyToken, tokenHash: verifyHash } = generateOpaqueToken(32);
  const verifyExpiresAt = new Date(Date.now() + EMAIL_VERIFY_TTL_MS);
  const safeCallback = input.callbackUrl ? sanitizeCallbackUrl(input.callbackUrl, "") : "";

  let result: {
    user: { id: string; name: string; email: string; role: UserRole; customerRole: CustomerRole | null };
    outboxJobId: string;
  };
  try {
    result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: input.name,
          email: input.email,
          phone: input.phone ? input.phone : null,
          passwordHash,
          role: UserRole.USER,
          customerRole: input.customerRole,
          academyId: null,
          isActive: true,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          customerRole: true,
        },
      });

      await tx.verificationToken.create({
        data: {
          userId: user.id,
          purpose: TokenPurpose.EMAIL_VERIFY,
          tokenHash: verifyHash,
          expiresAt: verifyExpiresAt,
        },
      });

      await ensureSignupCapabilities(
        tx,
        user.id,
        input.customerRole,
        input.optionalApplies ?? [],
      );

      const outboxJob = await tx.outboxJob.create({
        data: {
          jobType: "SEND_EMAIL_VERIFICATION",
          payload: {
            userId: user.id,
            email: user.email,
            name: user.name,
            verifyToken,
            ...(safeCallback ? { callbackUrl: safeCallback } : {}),
          },
        },
        select: { id: true },
      });

      return { user, outboxJobId: outboxJob.id };
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ConflictError(
        "An account with this email already exists. Please verify your email or sign in.",
      );
    }
    throw err;
  }

  await tryDispatchOutboxJobNow(result.outboxJobId);

  return {
    user: result.user,
    verificationRequired: true as const,
  };
}

/** @deprecated Use registerUser */
export const registerStudent = registerUser;

export async function updateUserInterests(userId: string, customerRole: CustomerRole) {
  return prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: { customerRole },
    });
    const { syncPrimaryInterestFromCapabilities } = await import(
      "@/modules/account/capabilities.service"
    );
    await syncPrimaryInterestFromCapabilities(tx, userId, customerRole);
    return tx.user.findUniqueOrThrow({
      where: { id: userId },
      select: { id: true, customerRole: true },
    });
  });
}

/**
 * Authenticates an existing verified user using constant-time scrypt verification.
 */
export async function loginWithPassword(input: LoginInput, meta: RequestMeta) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      customerRole: true,
      isActive: true,
      emailVerifiedAt: true,
      passwordHash: true,
    },
  });

  if (!user || !user.passwordHash) {
    await verifyPassword(input.password, DUMMY_SCRYPT_HASH);
    throw new UnauthorizedError("Invalid email or password.");
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    throw new UnauthorizedError("Invalid email or password.");
  }

  if (!user.isActive) {
    throw new ForbiddenError("This account has been deactivated.");
  }

  if (!user.emailVerifiedAt) {
    throw new AppError(
      403,
      "FORBIDDEN",
      "Please verify your email address before signing in. Check your inbox or request a new verification link.",
      { reason: "EMAIL_NOT_VERIFIED" },
    );
  }

  const session = await createSession(user.id, meta);
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      customerRole: user.customerRole,
    },
    ...session,
  };
}

/**
 * Atomically consumes an EMAIL_VERIFY token and stamps `emailVerifiedAt` on the user account.
 */
export async function verifyEmailWithToken(rawToken: string): Promise<{ email: string }> {
  const tokenHash = sha256Hex(rawToken);
  const now = new Date();

  return prisma.$transaction(async (tx) => {
    const tokenRecord = await tx.verificationToken.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        userId: true,
        purpose: true,
        expiresAt: true,
        consumedAt: true,
        user: {
          select: {
            email: true,
            isActive: true,
            emailVerifiedAt: true,
          },
        },
      },
    });

    if (
      !tokenRecord ||
      tokenRecord.purpose !== TokenPurpose.EMAIL_VERIFY ||
      tokenRecord.consumedAt !== null ||
      tokenRecord.expiresAt <= now
    ) {
      throw new ValidationError("Verification link is invalid or has expired.");
    }

    if (!tokenRecord.user.isActive) {
      throw new ForbiddenError("This account has been deactivated.");
    }

    const updatedToken = await tx.verificationToken.updateMany({
      where: { id: tokenRecord.id, consumedAt: null },
      data: { consumedAt: now },
    });

    if (updatedToken.count !== 1) {
      throw new ValidationError("Verification link has already been used.");
    }

    // Consume any remaining unused EMAIL_VERIFY tokens so stale links cannot linger.
    await tx.verificationToken.updateMany({
      where: {
        userId: tokenRecord.userId,
        purpose: TokenPurpose.EMAIL_VERIFY,
        consumedAt: null,
      },
      data: { consumedAt: now },
    });

    if (!tokenRecord.user.emailVerifiedAt) {
      await tx.user.update({
        where: { id: tokenRecord.userId },
        data: { emailVerifiedAt: now },
      });
    }

    return { email: tokenRecord.user.email };
  });
}

/**
 * Generates a fresh verification token + outbox email for an unverified active account
 * without revealing whether the email exists or is already verified.
 */
export async function resendEmailVerification(
  email: string,
  callbackUrl?: string,
): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      name: true,
      isActive: true,
      emailVerifiedAt: true,
    },
  });

  if (!user || !user.isActive || user.emailVerifiedAt !== null) {
    return;
  }

  const { rawToken, tokenHash } = generateOpaqueToken(32);
  const expiresAt = new Date(Date.now() + EMAIL_VERIFY_TTL_MS);
  const safeCallback = callbackUrl ? sanitizeCallbackUrl(callbackUrl, "") : "";
  const now = new Date();

  const outboxJob = await prisma.$transaction(async (tx) => {
    await tx.verificationToken.updateMany({
      where: {
        userId: user.id,
        purpose: TokenPurpose.EMAIL_VERIFY,
        consumedAt: null,
      },
      data: { consumedAt: now },
    });

    await tx.verificationToken.create({
      data: {
        userId: user.id,
        purpose: TokenPurpose.EMAIL_VERIFY,
        tokenHash,
        expiresAt,
      },
    });

    return tx.outboxJob.create({
      data: {
        jobType: "SEND_EMAIL_VERIFICATION",
        payload: {
          userId: user.id,
          email: user.email,
          name: user.name,
          verifyToken: rawToken,
          ...(safeCallback ? { callbackUrl: safeCallback } : {}),
        },
      },
      select: { id: true },
    });
  });

  await tryDispatchOutboxJobNow(outboxJob.id);
}

/**
 * Generates a single-use password reset token and enqueues an outbox email job
 * without revealing whether the email is registered.
 */
export async function requestPasswordReset(email: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, name: true, isActive: true },
  });

  if (!user || !user.isActive) {
    return;
  }

  const { rawToken, tokenHash } = generateOpaqueToken(32);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  const outboxJob = await prisma.$transaction(async (tx) => {
    await tx.verificationToken.create({
      data: {
        userId: user.id,
        purpose: TokenPurpose.PASSWORD_RESET,
        tokenHash,
        expiresAt,
      },
    });

    return tx.outboxJob.create({
      data: {
        jobType: "SEND_PASSWORD_RESET",
        payload: {
          userId: user.id,
          email: user.email,
          name: user.name,
          resetToken: rawToken,
        },
      },
      select: { id: true },
    });
  });

  await tryDispatchOutboxJobNow(outboxJob.id);
}

/**
 * Atomically consumes a password reset token, updates the password,
 * increments tokenVersion, and revokes all active sessions.
 */
export async function resetPasswordWithToken(
  rawToken: string,
  newPassword: string,
): Promise<void> {
  const tokenHash = sha256Hex(rawToken);
  const now = new Date();
  const newPasswordHash = await hashPassword(newPassword);

  await prisma.$transaction(async (tx) => {
    const tokenRecord = await tx.verificationToken.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        userId: true,
        purpose: true,
        expiresAt: true,
        consumedAt: true,
      },
    });

    if (
      !tokenRecord ||
      tokenRecord.purpose !== TokenPurpose.PASSWORD_RESET ||
      tokenRecord.consumedAt !== null ||
      tokenRecord.expiresAt <= now
    ) {
      throw new ValidationError("Reset link is invalid or has expired.");
    }

    const updatedToken = await tx.verificationToken.updateMany({
      where: { id: tokenRecord.id, consumedAt: null },
      data: { consumedAt: now },
    });

    if (updatedToken.count !== 1) {
      throw new ValidationError("Reset link has already been used.");
    }

    await tx.user.update({
      where: { id: tokenRecord.userId },
      data: {
        passwordHash: newPasswordHash,
        tokenVersion: { increment: 1 },
      },
    });

    await tx.session.updateMany({
      where: { userId: tokenRecord.userId, revokedAt: null },
      data: { revokedAt: now },
    });
  });
}
