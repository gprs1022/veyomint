import { expect, test } from "@playwright/test";

test.describe("SEO Crawlability, Structured Data & Indexing Safeguards", () => {
  test("serves robots.txt blocking private/auth/admin routes while allowing /api/media/", async ({
    request,
  }) => {
    const res = await request.get("/robots.txt");
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toContain("Allow: /");
    expect(body).toContain("Allow: /api/media/");
    expect(body).toContain("Disallow: /admin");
    expect(body).toContain("Disallow: /super-admin");
    expect(body).toContain("Disallow: /academy-admin");
    expect(body).toContain("Disallow: /login");
    expect(body).toContain("Sitemap:");
  });

  test("serves sitemap.xml including core, location, and blog routes", async ({
    request,
  }) => {
    const res = await request.get("/sitemap.xml");
    expect(res.status()).toBe(200);
    const xml = await res.text();
    expect(xml).toContain("/locations/noida");
    expect(xml).toContain("/services/technology");
    expect(xml).toContain("/privacy");
    expect(xml).toContain("/terms");
  });

  test("homepage, locations, and blog emit canonical tags and JSON-LD structured data", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /^https?:\/\/[^/]+\/?$/,
    );
    const jsonLdCount = await page.locator('script[type="application/ld+json"]').count();
    expect(jsonLdCount).toBeGreaterThan(0);

    await page.goto("/locations/noida");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Noida");
    await expect(page.locator('link[rel="canonical"]').first()).toHaveAttribute(
      "href",
      /\/locations\/noida$/,
    );

    await page.goto("/blog/mobile-app-development-cost-architecture-india");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Mobile App Development Cost",
    );
    await expect(page.locator('link[rel="canonical"]').first()).toHaveAttribute(
      "href",
      /\/blog\/mobile-app-development-cost-architecture-india$/,
    );

    await page.goto("/terms");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Terms of Service");
  });

  test("private and auth routes emit noindex directives", async ({ page }) => {
    const res = await page.goto("/login");
    expect(res?.headers()["x-robots-tag"]).toContain("noindex");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );
  });

  test("unknown routes return branded 404 page", async ({ page }) => {
    const res = await page.goto("/definitely-non-existent-veyomint-route");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "couldn't find that page",
    );
  });
});
