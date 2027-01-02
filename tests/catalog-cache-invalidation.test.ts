import { describe, expect, it } from "vitest";
import {
  invalidateAcademyCourseCatalog,
  invalidateStoreCatalog,
} from "@/modules/admin/admin.service";

describe("catalog cache invalidation helpers", () => {
  it("exports academy and store catalog invalidators", () => {
    expect(typeof invalidateAcademyCourseCatalog).toBe("function");
    expect(typeof invalidateStoreCatalog).toBe("function");
  });

});