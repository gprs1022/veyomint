import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

const repoRoot = process.cwd();

try {
  process.loadEnvFile(join(repoRoot, ".env"));
} catch {
  // optional
}

export default defineConfig({
  globalSetup: join(repoRoot, "e2e/global-setup-student-auth.ts"),
  testDir: join(repoRoot, "e2e"),
  testMatch: ["phase4-billing-security.spec.ts", "phase3-academy-and-store.spec.ts"],
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [
    ["list"],
    [
      "json",
      {
        outputFile: join(repoRoot, "docs/audits/student-buyer-flow/qa-evidence/phase4/playwright-results.json"),
      },
    ],
  ],
  use: {
    baseURL: process.env.QA_BASE_URL ?? "http://127.0.0.1:3100",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], channel: "chrome" } }],
  webServer: process.env.QA_SKIP_WEBSERVER
    ? undefined
    : {
        cwd: repoRoot,
        command: "npx next start -p 3100",
        url: "http://127.0.0.1:3100/api/health/live",
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
        env: { ...process.env, NODE_ENV: "production" },
      },
});