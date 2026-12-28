import { describe, expect, it } from "vitest";
import {
  TECHNOLOGY_AI_PILLS,
  TECHNOLOGY_ENGINEERING_PILLS,
} from "@/modules/technology/technology-stack.data";

describe("technology stack pills", () => {
  it("includes software and AI engineering context", () => {
    expect(TECHNOLOGY_ENGINEERING_PILLS).toContain("TypeScript");
    expect(TECHNOLOGY_AI_PILLS).toContain("Prompt engineering");
    expect(TECHNOLOGY_AI_PILLS).toContain("RAG");
  });
});