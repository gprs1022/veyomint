import { describe, expect, it } from "vitest";
import { CustomerRole, PlatformCapability } from "@prisma/client";
import {
  customerRoleToSignupCapabilities,
  deriveCustomerRoleFromActiveCapabilities,
} from "@/modules/account/capabilities.schema";

describe("capabilities.schema", () => {
  it("maps signup customer role to active capabilities", () => {
    expect(customerRoleToSignupCapabilities(CustomerRole.BUYER).active).toEqual([
      PlatformCapability.BUYER,
    ]);
    expect(customerRoleToSignupCapabilities(CustomerRole.BOTH).active).toContain(
      PlatformCapability.STUDENT,
    );
  });

  it("derives customer role from active capabilities", () => {
    expect(
      deriveCustomerRoleFromActiveCapabilities([
        { capability: PlatformCapability.BUYER, status: "ACTIVE" },
        { capability: PlatformCapability.STUDENT, status: "ACTIVE" },
      ]),
    ).toBe(CustomerRole.BOTH);
  });
});