import { expect, test } from "@playwright/test";
import { studentAuthStoragePath } from "./student-auth";

test.use({ storageState: studentAuthStoragePath });

test.describe("Phase 4 — billing documents", () => {
  test("billing summary explains invoices vs receipts and shows document links", async ({ page }) => {
    const res = await page.goto("/academy/billing");
    expect(res?.status()).toBe(200);
    await expect(page.getByText("Fee invoices").first()).toBeVisible();
    await expect(page.getByText("Payment receipts").first()).toBeVisible();
    const viewInvoice = page.getByRole("link", { name: "View invoice" });
    if ((await viewInvoice.count()) > 0) {
      await viewInvoice.first().click();
      await expect(page).toHaveURL(/\/academy\/billing\/invoices\//);
      await expect(page.getByRole("heading", { name: /Academy fee invoice/i })).toBeVisible();
    }
  });

  test("foreign invoice id is not shown to the signed-in student", async ({ page }) => {
    await page.goto("/academy/billing/invoices/00000000-0000-4000-8000-000000009999");
    await expect(page.getByRole("heading", { name: "Academy fee invoice" })).toHaveCount(0);
    await expect(page.getByText(/not found|could not be found|404/i)).toBeVisible();
  });
});

test.describe("Phase 4 — password UX", () => {
  test("settings shows confirm password and visibility toggles", async ({ page }) => {
    const res = await page.goto("/account/settings");
    expect(res?.status()).toBe(200);
    await expect(page.getByLabel("Confirm new password")).toBeVisible();
    await expect(page.getByRole("button", { name: "Show password" }).first()).toBeVisible();
  });
});

test.describe("Phase 4 — workspace progress dedupe", () => {
  test.setTimeout(90_000);

  test("course workspace has single progressbar after interactive load", async ({ page }) => {
    await page.goto("/academy/dashboard/2d-character-animation-fundamentals");
    await expect(page.getByText(/Loading curriculum and activities/)).toBeHidden({ timeout: 45_000 });
    await expect(page.getByRole("progressbar")).toHaveCount(1);
  });
});