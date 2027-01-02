import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

try {
  process.loadEnvFile(".env");
} catch {
  // optional
}

export default defineConfig({
  testDir: join(process.cwd(), "e2e"),
  testMatch: "phase3-academy-and-store.spec.ts",
  fullyParallel: false,
  retries: 0,
  reporter: [
    ["list"],
    [
      "json",
      {
        outputFile: join(
          process.cwd(),
          "docs/audits/student-buyer-flow/qa-evidence/phase3/playwright-results.json",
        ),
      },
    ],
  ],
  use: {
    baseURL: process.env.QA_BASE_URL ?? "http://localhost:3001",
    trace: "retain-on-failure",
    screenshot: "on",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], channel: "chrome" } }],
});