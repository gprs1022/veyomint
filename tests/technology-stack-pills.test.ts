import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  TECHNOLOGY_AI_PILLS,
  TECHNOLOGY_ENGINEERING_PILLS,
} from "@/modules/technology/technology-stack.data";

const publicRoot = path.join(process.cwd(), "public");

describe("technology stack pills", () => {
  it("includes software and AI engineering context", () => {
    const engineeringNames = TECHNOLOGY_ENGINEERING_PILLS.map((p) => p.name);
    const aiNames = TECHNOLOGY_AI_PILLS.map((p) => p.name);
    expect(engineeringNames).toContain("TypeScript");
    expect(aiNames).toContain("Prompt engineering");
    expect(aiNames).toContain("RAG");
  });

  it("ships a public icon for each marquee item", () => {
    const all = [...TECHNOLOGY_ENGINEERING_PILLS, ...TECHNOLOGY_AI_PILLS];
    for (const item of all) {
      expect(item.iconSrc).toMatch(
        /^\/marketing\/technology\/tools\/categories\/(engineering|ai)\/.+\.svg$/,
      );
      const diskPath = path.join(publicRoot, item.iconSrc.replace(/^\//, ""));
      expect(existsSync(diskPath), `missing ${diskPath}`).toBe(true);
    }
  });
});