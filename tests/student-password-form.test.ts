import { describe, expect, it } from "vitest";

/** Mirrors client-side gate before CHANGE_PASSWORD API call. */
function passwordsMatch(newPassword: string, confirmPassword: string): boolean {
  return newPassword === confirmPassword;
}

describe("student password confirmation", () => {
  it("blocks submit when confirmation mismatches", () => {
    expect(passwordsMatch("LocalDevOnly!2026", "different")).toBe(false);
  });

  it("allows submit when confirmation matches", () => {
    expect(passwordsMatch("LocalDevOnly!2026", "LocalDevOnly!2026")).toBe(true);
  });
});