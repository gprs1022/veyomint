import { expect, test } from "@playwright/test";

test.describe("Veyomint critical journeys & security gates", () => {
  test("renders 7-item main navigation and navigates to Academy and Studios", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Engineering Technology/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Where Technology Meets Creativity/i }),
    ).toBeVisible();
    await expect(
      page.locator('footer a[href="https://www.instagram.com/veyomint"]'),
    ).toBeVisible();
    await expect(
      page.locator('footer a[href="https://www.linkedin.com/company/veyomint"]'),
    ).toBeVisible();

    const nav = page.getByRole("navigation", { name: "Main navigation" });
    await expect(nav.getByRole("link", { name: "Home" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Studios" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Products" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Portfolio" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Company" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Academy" })).toBeVisible();

    await nav.getByRole("link", { name: "Academy" }).click();
    await expect(page).toHaveURL(/\/academy$/);
    await expect(page.getByRole("heading", { name: /Learn Animation/i })).toBeVisible();
  });

  test("toggles Light and Dark mode and switches interactive homepage tabs", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await page.getByRole("button", { name: "Switch to light mode" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    const saved = await page.evaluate(() => localStorage.getItem("veyomint-theme"));
    expect(saved).toBe("light");

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    await page.getByRole("button", { name: "Creative Capabilities" }).click();
    await page.getByRole("button", { name: "Creative Tools" }).click();
    await expect(page.getByText("Blender 3D", { exact: true })).toBeVisible();
  });

  test("has zero horizontal overflow at 360px mobile viewport and opens drawer", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);

    await page.getByRole("button", { name: "Open navigation menu" }).click();
    const drawer = page.getByRole("dialog", { name: "Mobile navigation" });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole("link", { name: "Academy", exact: true })).toBeVisible();
    await expect(drawer.getByRole("link", { name: "Start a Project", exact: true })).toBeVisible();
  });

  test("redirects unauthenticated visitors away from /admin and /academy/dashboard", async ({
    page,
  }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login\?callbackUrl=%2Fadmin/);

    await page.goto("/academy/dashboard");
    await expect(page).toHaveURL(/\/login\?callbackUrl=%2Facademy%2Fdashboard/);
  });

  test("enforces API auth & health contracts", async ({ request }) => {
    const live = await request.get("/api/health/live");
    expect(live.status()).toBe(200);
    const liveJson = await live.json();
    expect(liveJson.ok).toBe(true);

    const adminRes = await request.get("/api/admin/overview");
    expect(adminRes.status()).toBe(401);
    expect(adminRes.headers()["cache-control"]).toBe("no-store, private");

    const invalidInquiry = await request.post("/api/inquiries", {
      data: { name: "A", email: "bad", inquiryType: "web", message: "short" },
    });
    expect(invalidInquiry.status()).toBe(400);
  });
});
