import { describe, expect, it } from "vitest";
import { getServerEnv } from "@/lib/env";

describe("server env validation", () => {
  it("throws when required secrets are missing", () => {
    const prevDb = process.env.DATABASE_URL;
    const prevAuth = process.env.AUTH_SECRET;
    delete process.env.DATABASE_URL;
    delete process.env.AUTH_SECRET;

    expect(() => getServerEnv()).toThrow(/Invalid environment configuration/);

    if (prevDb !== undefined) process.env.DATABASE_URL = prevDb;
    if (prevAuth !== undefined) process.env.AUTH_SECRET = prevAuth;
  });
});
