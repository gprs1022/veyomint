import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

describe("academy workspace layouts", () => {
  it("includes dashboard and billing AuthenticatedWorkspaceFrame layouts", () => {
    const root = resolve(process.cwd(), "src/app/academy");
    expect(existsSync(resolve(root, "dashboard/layout.tsx"))).toBe(true);
    expect(existsSync(resolve(root, "billing/layout.tsx"))).toBe(true);
  });
});