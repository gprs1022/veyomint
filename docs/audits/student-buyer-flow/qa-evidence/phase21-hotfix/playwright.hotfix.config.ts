import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

try {
  process.loadEnvFile(".env");
} catch {
  // optional .env
}

/** Reuses an already-running dev server (default port 3001 in this hotfix pass). */
export default defineConfig({
  testDir: join(process.cwd(), "e2e"),
  testMatch: "phase21-hotfix-workspace.spec.ts",
  fullyParallel: false,
  retries: 0,
  reporter: [
    ["list"],
    [
      "json",
      {
        outputFile: join(
          process.cwd(),
          "docs/audits/student-buyer-flow/qa-evidence/phase21-hotfix/playwright-results.json",
        ),
      },
    ],
  ],
  use: {
    baseURL: process.env.QA_BASE_URL ?? "http://localhost:3100",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        channel: "chrome",
      },
    },
  ],
});