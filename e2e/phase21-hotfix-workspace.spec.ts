import { expect, test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const COURSE_PATH = "/academy/dashboard/2d-character-animation-fundamentals";
const CONSENT_KEY = "veyomint_analytics_consent";
const STUDENT_EMAIL = process.env.SEED_USER_STUDENT_EMAIL ?? "student@veyomint.local";
const STUDENT_PASSWORD = process.env.SEED_DEV_PASSWORD ?? "LocalDevOnly!2026";
const evidenceDir = join(
  process.cwd(),
  "docs/audits/student-buyer-flow/qa-evidence/phase21-hotfix",
);

type ConsoleRecord = { type: string; text: string };

async function loginStudent(page: import("@playwright/test").Page) {
  const loginRes = await page.request.post("/api/auth/login", {
    data: { email: STUDENT_EMAIL, password: STUDENT_PASSWORD },
  });
  expect(loginRes.ok(), `login API status ${loginRes.status()}`).toBeTruthy();
  const gotoRes = await page.goto(COURSE_PATH, { waitUntil: "domcontentloaded" });
  expect(gotoRes?.status(), "course workspace HTTP status").toBe(200);
}

function attachConsoleCollector(page: import("@playwright/test").Page): ConsoleRecord[] {
  const records: ConsoleRecord[] = [];
  page.on("console", (msg) => {
    const type = msg.type();
    if (type === "error" || type === "warning" || type === "log") {
      records.push({ type, text: msg.text() });
    }
  });
  page.on("requestfailed", (req) => {
    records.push({
      type: "requestfailed",
      text: `${req.failure()?.errorText ?? "failed"} ${req.url()}`,
    });
  });
  page.on("pageerror", (err) => {
    records.push({ type: "pageerror", text: err.message });
  });
  return records;
}

function filterCritical(records: ConsoleRecord[]): ConsoleRecord[] {
  return records.filter((r) => {
    const t = r.text.toLowerCase();
    if (t.includes("download the react devtools")) return false;
    if (t.includes("image with src") && t.includes("quality")) return false;
    return (
      t.includes("hydration") ||
      t.includes("did not match") ||
      t.includes("chunkloaderror") ||
      t.includes("loading chunk") ||
      t.includes("ssr: false") ||
      r.type === "pageerror"
    );
  });
}

async function assertWorkspaceInteractive(page: import("@playwright/test").Page) {
  await expect(page.locator("[data-auth-workspace]")).toBeVisible({ timeout: 15_000 });
  const upcoming = page.getByRole("heading", { name: "Upcoming Regular Classes" });
  await upcoming.scrollIntoViewIfNeeded();
  await expect(upcoming).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(/Loading curriculum and activities/)).toBeHidden({ timeout: 45_000 });
  await expect(page.getByRole("heading", { name: /Course Curriculum/ })).toBeVisible({
    timeout: 10_000,
  });
  await expect(page.getByRole("heading", { name: "Contact Academy Support" })).toBeVisible();
}

test.describe("Phase 2.1 P0 — course workspace runtime", () => {
  test.setTimeout(120_000);

  test("consent variants, reload stress, client navigation", async ({ browser }) => {
    const scenarios = [
      { name: "empty-localStorage", storage: null as string | null },
      { name: "consent-granted", storage: "granted" },
      { name: "consent-denied", storage: "denied" },
    ];

    const summary: { scenarios: { name: string; criticalConsole: ConsoleRecord[]; reloadCritical: ConsoleRecord[] }[] } =
      { scenarios: [] };

    mkdirSync(evidenceDir, { recursive: true });

    for (const scenario of scenarios) {
      const context = await browser.newContext();
      if (scenario.storage !== null) {
        await context.addInitScript(
          ({ key, value }) => {
            window.localStorage.setItem(key, value);
          },
          { key: CONSENT_KEY, value: scenario.storage },
        );
      } else {
        await context.addInitScript((key) => {
          window.localStorage.removeItem(key);
        }, CONSENT_KEY);
      }

      const page = await context.newPage();
      const consoleRecords = attachConsoleCollector(page);

      await loginStudent(page);
      await assertWorkspaceInteractive(page);

      if (scenario.storage === null) {
        const banner = page.locator(".analytics-consent-banner");
        if ((await banner.count()) > 0) {
          await expect(banner).toBeVisible({ timeout: 10_000 });
        }
      }

      const reloadCritical: ConsoleRecord[] = [];
      for (let i = 0; i < 5; i++) {
        const before = consoleRecords.length;
        await page.reload({ waitUntil: "networkidle" });
        await assertWorkspaceInteractive(page);
        reloadCritical.push(...filterCritical(consoleRecords.slice(before)));
      }

      const navPage = await context.newPage();
      attachConsoleCollector(navPage);
      await navPage.goto("/academy/dashboard");
      await navPage.getByRole("link", { name: /2D Character/i }).first().click();
      await assertWorkspaceInteractive(navPage);

      await page.screenshot({
        path: join(evidenceDir, `workspace-${scenario.name}.png`),
        fullPage: false,
      });

      summary.scenarios.push({
        name: scenario.name,
        criticalConsole: filterCritical(consoleRecords),
        reloadCritical,
      });

      await context.close();
    }

    writeFileSync(join(evidenceDir, "hydration-console-summary.json"), JSON.stringify(summary, null, 2));

    for (const entry of summary.scenarios) {
      expect([...entry.criticalConsole, ...entry.reloadCritical], `critical console on ${entry.name}`).toEqual(
        [],
      );
    }
  });
});