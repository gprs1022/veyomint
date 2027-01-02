import { expect, test } from "@playwright/test";
import { studentAuthStoragePath } from "./student-auth";

test.use({ storageState: studentAuthStoragePath });

test.describe("Phase 3 — academy learning UX", () => {
  test.setTimeout(90_000);

  test("dashboard shows welcome name, progress, and next class or empty state", async ({ page }) => {
    const res = await page.goto("/academy/dashboard");
    expect(res?.status()).toBe(200);
    await expect(page.locator("[data-auth-workspace]")).toBeVisible();
    await expect(page.getByRole("heading", { name: /Welcome back/i })).toBeVisible();
    await expect(page.getByText(/Signed in as/i)).toHaveCount(0);
    const nextClass = page.getByRole("heading", { name: "Next live class" });
    const noClass = page.getByText("No upcoming live classes on your schedule");
    expect((await nextClass.count()) + (await noClass.count())).toBeGreaterThan(0);
  });

  test("course workspace shows progress and attendance empty phrasing", async ({ page }) => {
    const slug = "2d-character-animation-fundamentals";
    const res = await page.goto(`/academy/dashboard/${slug}`);
    expect(res?.status()).toBe(200);
    await expect(page.getByText(/Loading curriculum and activities/)).toBeHidden({ timeout: 45_000 });
    await expect(page.getByText("Learning progress")).toBeVisible();
    await expect(page.getByRole("progressbar")).toHaveCount(1);
    const attendance = page.getByText(/Attendance:/);
    await expect(attendance.first()).toBeVisible();
  });
});

test.describe("Phase 3 — store account redirects", () => {
  test("orders redirect lands on My orders", async ({ page }) => {
    await page.goto("/account/orders");
    await page.waitForURL(/\/store\/account\?section=orders/, { timeout: 15_000 });
    await expect(page.getByRole("heading", { name: "My orders", level: 2 })).toBeVisible();
  });

  test("downloads redirect lands on Downloads section", async ({ page }) => {
    await page.goto("/account/downloads");
    await page.waitForURL(/\/store\/account\?section=downloads/, { timeout: 15_000 });
    await expect(page.getByRole("heading", { name: "Downloads & licenses", level: 2 })).toBeVisible();
  });
});