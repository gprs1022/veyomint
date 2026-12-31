import { describe, expect, it } from "vitest";
import { superAdminUsersListQuerySchema } from "@/modules/account/super-admin-users.schema";

describe("superAdminUsersListQuerySchema", () => {
  it("defaults page and limit", () => {
    const parsed = superAdminUsersListQuerySchema.parse({});
    expect(parsed.page).toBe(1);
    expect(parsed.limit).toBe(20);
  });

  it("caps limit at 50", () => {
    expect(() => superAdminUsersListQuerySchema.parse({ limit: "51" })).toThrow();
  });

  it("parses filters", () => {
    const parsed = superAdminUsersListQuerySchema.parse({
      q: "pradeep",
      staffRole: "SUPER_ADMIN",
      isActive: "false",
      emailVerified: "verified",
    });
    expect(parsed.q).toBe("pradeep");
    expect(parsed.isActive).toBe(false);
    expect(parsed.emailVerified).toBe("verified");
  });
});