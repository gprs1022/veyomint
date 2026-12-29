import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ACADEMY_TOOLS_PLANNED, ACADEMY_TOOLS_TAUGHT } from "@/modules/academy/academy-tools.data";

const publicRoot = path.join(process.cwd(), "public");

describe("academy tool marquee icons", () => {
  const all = [...ACADEMY_TOOLS_TAUGHT, ...ACADEMY_TOOLS_PLANNED];

  it("every tool has an iconSrc on disk", () => {
    for (const tool of all) {
      expect(tool.iconSrc, tool.id).toBeTruthy();
      const file = path.join(publicRoot, tool.iconSrc!.replace(/^\//, ""));
      expect(existsSync(file), `${tool.id} → ${tool.iconSrc}`).toBe(true);
    }
  });
});