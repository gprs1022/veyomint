import { beforeEach, describe, expect, it, vi } from "vitest";
import { CustomerRole, TokenPurpose, UserRole } from "@prisma/client";
import { hashPassword, sha256Hex } from "@/lib/crypto";
import { AppError, ValidationError } from "@/lib/http";

const mockUserCreate = vi.fn();
const mockUserFindUnique = vi.fn();
const mockUserUpdate = vi.fn();
const mockTokenCreate = vi.fn();
const mockTokenFindUnique = vi.fn();
const mockTokenUpdateMany = vi.fn();
const mockOutboxCreate = vi.fn();
const mockCreateSession = vi.fn();
const mockTryDispatchOutboxJobNow = vi.fn();

vi.mock("@/lib/db", () => ({
  prisma: {
    $transaction: async (cb: (tx: unknown) => Promise<unknown>) =>
      cb({
        academy: {
          findFirst: vi.fn().mockResolvedValue({ id: "acad-1" }),
        },
        user: {
          create: (...args: unknown[]) => mockUserCreate(...args),
          update: (...args: unknown[]) => mockUserUpdate(...args),
        },
        verificationToken: {
          create: (...args: unknown[]) => mockTokenCreate(...args),
          findUnique: (...args: unknown[]) => mockTokenFindUnique(...args),
          updateMany: (...args: unknown[]) => mockTokenUpdateMany(...args),
        },
        outboxJob: {
          create: (...args: unknown[]) => mockOutboxCreate(...args),
        },
        userCapability: {
          upsert: vi.fn().mockResolvedValue({ id: "cap-1" }),
        },
        roleApplication: {
          findFirst: vi.fn().mockResolvedValue(null),
          create: vi.fn().mockResolvedValue({ id: "app-1" }),
        },
      }),
    user: {
      findUnique: (...args: unknown[]) => mockUserFindUnique(...args),
    },
  },
}));

vi.mock("@/lib/auth/session", () => ({
  createSession: (...args: unknown[]) => mockCreateSession(...args),
}));

vi.mock("@/modules/cms/outbox.service", () => ({
  tryDispatchOutboxJobNow: (...args: unknown[]) => mockTryDispatchOutboxJobNow(...args),
}));

import {
  loginWithPassword,
  registerStudent,
  resendEmailVerification,
  verifyEmailWithToken,
} from "@/modules/auth/auth.service";

describe("email verification before login flow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockTryDispatchOutboxJobNow.mockResolvedValue(undefined);
    mockCreateSession.mockResolvedValue({
      rawToken: "session-token",
      expiresAt: new Date(Date.now() + 60_000),
    });
  });

  it("registers user without creating a session and dispatches verification email job", async () => {
    mockUserCreate.mockResolvedValueOnce({
      id: "user-1",
      name: "Asha Rao",
      email: "asha@example.com",
      role: UserRole.USER,
      customerRole: CustomerRole.STUDENT,
    });
    mockOutboxCreate.mockResolvedValueOnce({ id: "job-1" });

    const result = await registerStudent({
      name: "Asha Rao",
      email: "asha@example.com",
      password: "Password123!",
      phone: "",
      customerRole: CustomerRole.STUDENT,
      callbackUrl: "/academy/checkout/2d-character-animation-fundamentals",
    });

    expect(result.verificationRequired).toBe(true);
    expect(mockCreateSession).not.toHaveBeenCalled();
    expect(mockTokenCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: "user-1",
          purpose: TokenPurpose.EMAIL_VERIFY,
        }),
      }),
    );
    expect(mockOutboxCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          jobType: "SEND_EMAIL_VERIFICATION",
        }),
      }),
    );
    expect(mockTryDispatchOutboxJobNow).toHaveBeenCalledWith("job-1");
  });

  it("blocks login when emailVerifiedAt is null and allows login after verification", async () => {
    const passwordHash = await hashPassword("Password123!");
    mockUserFindUnique.mockResolvedValueOnce({
      id: "user-1",
      name: "Asha Rao",
      email: "asha@example.com",
      role: UserRole.USER,
      customerRole: CustomerRole.STUDENT,
      isActive: true,
      emailVerifiedAt: null,
      passwordHash,
    });

    await expect(
      loginWithPassword({ email: "asha@example.com", password: "Password123!" }, {}),
    ).rejects.toMatchObject({
      status: 403,
      details: { reason: "EMAIL_NOT_VERIFIED" },
    } satisfies Partial<AppError>);
    expect(mockCreateSession).not.toHaveBeenCalled();

    mockUserFindUnique.mockResolvedValueOnce({
      id: "user-1",
      name: "Asha Rao",
      email: "asha@example.com",
      role: UserRole.USER,
      customerRole: CustomerRole.STUDENT,
      isActive: true,
      emailVerifiedAt: new Date(),
      passwordHash,
    });

    const loggedIn = await loginWithPassword(
      { email: "asha@example.com", password: "Password123!" },
      {},
    );
    expect(loggedIn.user.email).toBe("asha@example.com");
    expect(mockCreateSession).toHaveBeenCalledWith("user-1", {});
  });

  it("consumes valid EMAIL_VERIFY token and sets emailVerifiedAt, rejecting expired tokens", async () => {
    const rawToken = "valid_verification_token_123456";
    mockTokenFindUnique.mockResolvedValueOnce({
      id: "tok-1",
      userId: "user-1",
      purpose: TokenPurpose.EMAIL_VERIFY,
      expiresAt: new Date(Date.now() + 60_000),
      consumedAt: null,
      user: {
        email: "asha@example.com",
        isActive: true,
        emailVerifiedAt: null,
      },
    });
    mockTokenUpdateMany.mockResolvedValue({ count: 1 });

    const verified = await verifyEmailWithToken(rawToken);
    expect(verified.email).toBe("asha@example.com");
    expect(mockTokenFindUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { tokenHash: sha256Hex(rawToken) },
      }),
    );
    expect(mockUserUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "user-1" },
        data: expect.objectContaining({ emailVerifiedAt: expect.any(Date) }),
      }),
    );

    mockTokenFindUnique.mockResolvedValueOnce({
      id: "tok-expired",
      userId: "user-1",
      purpose: TokenPurpose.EMAIL_VERIFY,
      expiresAt: new Date(Date.now() - 10_000),
      consumedAt: null,
      user: {
        email: "asha@example.com",
        isActive: true,
        emailVerifiedAt: null,
      },
    });

    await expect(verifyEmailWithToken("expired_token_1234567890")).rejects.toBeInstanceOf(
      ValidationError,
    );
  });

  it("resends verification silently only for unverified active accounts", async () => {
    mockUserFindUnique.mockResolvedValueOnce(null);
    await resendEmailVerification("missing@example.com");
    expect(mockOutboxCreate).not.toHaveBeenCalled();

    mockUserFindUnique.mockResolvedValueOnce({
      id: "user-2",
      email: "verified@example.com",
      name: "Verified",
      isActive: true,
      emailVerifiedAt: new Date(),
    });
    await resendEmailVerification("verified@example.com");
    expect(mockOutboxCreate).not.toHaveBeenCalled();

    mockUserFindUnique.mockResolvedValueOnce({
      id: "user-3",
      email: "pending@example.com",
      name: "Pending",
      isActive: true,
      emailVerifiedAt: null,
    });
    mockOutboxCreate.mockResolvedValueOnce({ id: "job-resend-1" });

    await resendEmailVerification("pending@example.com", "/academy");
    expect(mockOutboxCreate).toHaveBeenCalledTimes(1);
    expect(mockTryDispatchOutboxJobNow).toHaveBeenCalledWith("job-resend-1");
  });
});
