import { beforeEach, describe, expect, it, vi } from "vitest";
import { CustomerRole, UserRole } from "@prisma/client";

const mockEnrollmentCount = vi.fn();
const mockLicenseCount = vi.fn();

vi.mock("@/lib/db", () => ({
  prisma: {
    enrollment: { count: (...args: unknown[]) => mockEnrollmentCount(...args) },
    assetLicense: { count: (...args: unknown[]) => mockLicenseCount(...args) },
  },
}));

import { resolvePostLoginPath } from "@/lib/auth/post-login";

describe("resolvePostLoginPath", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockEnrollmentCount.mockResolvedValue(0);
    mockLicenseCount.mockResolvedValue(0);
  });

  it("honours safe callbackUrl first", async () => {
    const path = await resolvePostLoginPath({
      userId: "u1",
      role: UserRole.USER,
      customerRole: CustomerRole.BUYER,
      callbackUrl: "/store/checkout",
    });
    expect(path).toBe("/store/checkout");
    expect(mockEnrollmentCount).not.toHaveBeenCalled();
  });

  it("routes staff by role", async () => {
    await expect(
      resolvePostLoginPath({
        userId: "a1",
        role: UserRole.SUPER_ADMIN,
        customerRole: null,
      }),
    ).resolves.toBe("/super-admin");
    await expect(
      resolvePostLoginPath({
        userId: "a2",
        role: UserRole.ACADEMY_ADMIN,
        customerRole: null,
      }),
    ).resolves.toBe("/academy-admin");
  });

  it("routes buyer with licenses to store account", async () => {
    mockLicenseCount.mockResolvedValueOnce(2);
    const path = await resolvePostLoginPath({
      userId: "u1",
      role: UserRole.USER,
      customerRole: CustomerRole.BUYER,
    });
    expect(path).toBe("/store/account");
  });

  it("routes enrollments only to academy dashboard", async () => {
    mockEnrollmentCount.mockResolvedValueOnce(1);
    const path = await resolvePostLoginPath({
      userId: "u1",
      role: UserRole.USER,
      customerRole: CustomerRole.STUDENT,
    });
    expect(path).toBe("/academy/dashboard");
  });

  it("routes buyer without purchases to store catalog", async () => {
    const path = await resolvePostLoginPath({
      userId: "u1",
      role: UserRole.USER,
      customerRole: CustomerRole.BUYER,
    });
    expect(path).toBe("/store");
  });
});