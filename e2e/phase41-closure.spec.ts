import { expect, test } from "@playwright/test";
import { studentAuthStoragePath } from "./student-auth";

test.use({ storageState: studentAuthStoragePath });

test.describe("Phase 4.1 — settings hydration", () => {
  test("reloads without React hydration warnings", async ({ page }) => {
    const hydration: string[] = [];
    page.on("console", (msg) => {
      const t = msg.text();
      if (t.includes("hydrated but some attributes") || t.includes("Hydration failed")) {
        hydration.push(t);
      }
    });
    for (let i = 0; i < 5; i++) {
      await page.goto("/account/settings");
      await expect(page.getByRole("heading", { name: "Settings", level: 1 })).toBeVisible();
      await expect(page.getByLabel("Confirm new password")).toBeVisible({ timeout: 10_000 });
    }
    expect(hydration, hydration.join("\n---\n")).toHaveLength(0);
  });
});

test.describe("Phase 4.1 — orders and downloads sections", () => {
  test("orders route shows My orders section", async ({ page }) => {
    await page.goto("/account/orders");
    await page.waitForURL(/\/store\/account\?section=orders/, { timeout: 15_000 });
    await expect(page.locator("#store-orders")).toBeVisible();
    await expect(page.getByRole("heading", { name: "My orders", level: 2 })).toBeVisible();
  });

  test("downloads route shows Downloads section", async ({ page }) => {
    await page.goto("/account/downloads");
    await page.waitForURL(/\/store\/account\?section=downloads/, { timeout: 15_000 });
    await expect(page.locator("#store-downloads")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Downloads & licenses", level: 2 })).toBeVisible();
  });
});

test.describe("Phase 4.1 — public regression", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("unauthenticated billing redirects to login", async ({ page }) => {
    await page.goto("/academy/billing");
    await expect(page).toHaveURL(/\/login/);
  });

  test("public academy and store render", async ({ page }) => {
    const academy = await page.goto("/academy");
    expect(academy?.status()).toBe(200);
    const store = await page.goto("/store");
    expect(store?.status()).toBe(200);
    const login = await page.goto("/login");
    expect(login?.status()).toBe(200);
  });
});