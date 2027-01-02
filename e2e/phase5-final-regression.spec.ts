import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import {
  expect,
  test,
  type BrowserContextOptions,
  type Page,
} from "@playwright/test";

const INVENTORY_PATH = join(
  process.cwd(),
  "docs/audits/student-buyer-flow/qa-evidence/phase4-fixtures/fixture-inventory.json",
);
const evidenceDir = join(process.cwd(), "docs/audits/student-buyer-flow/qa-evidence/phase5");
const baseURL = () => process.env.QA_BASE_URL ?? "http://127.0.0.1:3100";
const MIN_FILE_BYTES = 500;

const inventory = JSON.parse(readFileSync(INVENTORY_PATH, "utf8")) as {
  users: {
    studentA: { email: string };
    studentB: { email: string };
    buyer: { email: string };
  };
  invoices: { id: string; invoiceNumber: string }[];
  academyOrder: { id: string };
  storeLicense: { id: string } | null;
};

const VIEWPORTS = [320, 375, 390, 768, 1024, 1440, 1920] as const;

type AuthRoute = {
  id: string;
  path: string;
  storage: "studentA" | "studentB" | "buyer" | "both";
  heading?: RegExp;
};

const AUTH_ROUTES: AuthRoute[] = [
  { id: "account-overview", path: "/account", storage: "studentA", heading: /Overview|Account/i },
  { id: "student-dashboard", path: "/academy/dashboard", storage: "studentA", heading: /Dashboard|My courses/i },
  {
    id: "course-workspace",
    path: "/academy/dashboard/2d-character-animation-fundamentals",
    storage: "studentA",
    heading: /2D|animation|fundamentals/i,
  },
  { id: "billing", path: "/academy/billing", storage: "studentA", heading: /Fees|payment|billing/i },
  {
    id: "invoice-doc",
    path: `/academy/billing/invoices/${inventory.invoices.find((i) => i.invoiceNumber.endsWith("INV-A-001"))!.id}`,
    storage: "studentA",
  },
  { id: "receipt-doc", path: `/academy/billing/receipts/${inventory.academyOrder.id}`, storage: "studentA" },
  { id: "store-orders", path: "/store/account?section=orders", storage: "buyer", heading: /My orders|Store purchases/i },
  {
    id: "store-downloads",
    path: "/store/account?section=downloads",
    storage: "buyer",
    heading: /Downloads|licenses/i,
  },
  { id: "profile", path: "/account/profile", storage: "studentA", heading: /Profile|personal/i },
  { id: "settings", path: "/account/settings", storage: "studentA", heading: /Settings|Security/i },
  { id: "inquiries", path: "/account/inquiries", storage: "studentA" },
];

const PUBLIC_ROUTES = [
  { id: "academy-landing", path: "/academy" },
  { id: "store-landing", path: "/store" },
  { id: "login", path: "/login" },
];

let studentAState: BrowserContextOptions["storageState"];
let buyerState: BrowserContextOptions["storageState"];

async function bodyOverflow(page: Page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const main = document.querySelector("main");
    const mainOverflow = main
      ? main.scrollWidth > main.clientWidth + 1
      : false;
    return {
      documentOverflow: doc.scrollWidth > doc.clientWidth + 1,
      mainOverflow,
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
    };
  });
}

function loadStoredState(slug: string) {
  const authPath = join(process.cwd(), "playwright", ".auth", `storage-${slug}.json`);
  if (!existsSync(authPath)) {
    throw new Error(`Missing ${authPath} — run: node scripts/qa-phase5-write-playwright-storage.mjs`);
  }
  return JSON.parse(readFileSync(authPath, "utf8")) as BrowserContextOptions["storageState"];
}

test.beforeAll(async () => {
  execFileSync("node", ["scripts/qa-phase5-write-playwright-storage.mjs"], {
    cwd: process.cwd(),
    env: { ...process.env, QA_BASE_URL: baseURL() },
    stdio: "inherit",
  });
  execFileSync("node", ["scripts/qa-phase5-ensure-download-fixture.mjs"], {
    cwd: process.cwd(),
    env: { ...process.env, QA_BASE_URL: baseURL() },
    stdio: "inherit",
  });

  studentAState = loadStoredState("student");
  buyerState = loadStoredState("buyer");
});

test.describe.configure({ mode: "serial" });
test.setTimeout(180_000);

function storageFor(key: AuthRoute["storage"]) {
  if (key === "buyer") return buyerState;
  return studentAState;
}

test.describe("P5-004 — owned digital asset download", () => {
  test("buyer receives nonempty fixture file via download API", async ({ playwright }) => {
    test.skip(!inventory.storeLicense, "No store license fixture");
    const api = await playwright.request.newContext({
      baseURL: baseURL(),
      storageState: buyerState,
    });
    const unauth = await playwright.request.newContext({ baseURL: baseURL() });

    const id = inventory.storeLicense!.id;
    const redirectRes = await api.get(`/api/store/download/${id}`, { maxRedirects: 0 });
    expect([302, 307, 308]).toContain(redirectRes.status());
    const location = redirectRes.headers().location;
    expect(location).toBeTruthy();

    const fileUrl = location!.startsWith("http") ? location! : new URL(location!, baseURL()).toString();
    const fileRes = await api.get(fileUrl);
    expect(fileRes.ok(), `fixture file ${fileRes.status()} ${fileUrl}`).toBeTruthy();
    const body = await fileRes.body();
    expect(body.byteLength).toBeGreaterThan(MIN_FILE_BYTES);
    const ct = fileRes.headers()["content-type"] ?? "";
    expect(ct).toMatch(/image\//);

    const otherStudent = await playwright.request.newContext({
      baseURL: baseURL(),
      storageState: studentAState,
    });
    const forbidden = await otherStudent.get(`/api/store/download/${id}`);
    expect([403, 404]).toContain(forbidden.status());
    await otherStudent.dispose();

    const noSession = await unauth.get(`/api/store/download/${id}`);
    expect(noSession.status()).toBe(401);
    await api.dispose();
    await unauth.dispose();
  });
});

test.describe("P5-005 — responsive regression", () => {
  for (const route of AUTH_ROUTES) {
    for (const width of VIEWPORTS) {
      test(`${route.id} @ ${width}px — no document overflow`, async ({ browser }) => {
        const ctx = await browser.newContext({
          storageState: storageFor(route.storage),
          viewport: { width, height: 800 },
        });
        const page = await ctx.newPage();
        const res = await page.goto(route.path, { waitUntil: "domcontentloaded" });
        expect(res?.status()).toBeLessThan(400);
        const overflow = await bodyOverflow(page);
        expect(
          overflow.documentOverflow,
          `${route.path} doc scroll ${overflow.scrollWidth} vs ${overflow.clientWidth}`,
        ).toBeFalsy();
        if (width === 375 && route.id === "store-downloads") {
          await page.screenshot({
            path: join(evidenceDir, "responsive-store-downloads-375.png"),
            fullPage: true,
          });
        }
        await ctx.close();
      });
    }
  }

  for (const route of PUBLIC_ROUTES) {
    test(`public ${route.id} @ 375px`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: 375, height: 800 } });
      const page = await ctx.newPage();
      await page.goto(route.path);
      const overflow = await bodyOverflow(page);
      expect(overflow.documentOverflow).toBeFalsy();
      await ctx.close();
    });
  }
});

test.describe("P5-007 — mobile consent banner", () => {
  test("academy hero heading and CTAs not covered by consent banner @ 375px", async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
    const page = await ctx.newPage();
    await page.goto("/academy");
    await page.evaluate(() => localStorage.removeItem("veyomint_analytics_consent"));
    await page.reload({ waitUntil: "networkidle" });
    const banner = page.locator(".analytics-consent-banner");
    const bannerVisible = await banner.isVisible().catch(() => false);
    if (!bannerVisible) {
      await banner.waitFor({ state: "visible", timeout: 8_000 }).catch(() => undefined);
    }
    test.skip(!(await banner.isVisible()), "Analytics consent banner not rendered (GTM build/runtime)");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const overlap = await page.evaluate(() => {
      const banner = document.querySelector(".analytics-consent-banner");
      const h1 = document.querySelector("main h1");
      const eyebrow = document.querySelector("main h1")?.previousElementSibling;
      const ctas = Array.from(document.querySelectorAll("main a")).filter((a) =>
        /Explore Courses|Browse Learning Tracks/i.test(a.textContent ?? ""),
      );
      if (!banner || !h1) return { ok: false, reason: "missing nodes" };
      const br = banner.getBoundingClientRect();
      const hits = (el: Element | null) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.left < br.right && r.right > br.left && r.top < br.bottom && r.bottom > br.top;
      };
      const intersectsHero =
        hits(h1) || hits(eyebrow ?? null) || ctas.some((c) => hits(c));
      return { ok: !intersectsHero, intersectsHero };
    });
    expect(overlap.ok, JSON.stringify(overlap)).toBeTruthy();
    await page.screenshot({ path: join(evidenceDir, "consent-banner-academy-375-after.png"), fullPage: false });
    await ctx.close();
  });
});

test.describe("P5-002 — authorization smoke", () => {
  test("student A cannot open student B invoice", async ({ browser }) => {
    const invB = inventory.invoices.find((i) => i.invoiceNumber?.endsWith?.("INV-B-001"));
    if (!invB) test.skip();
    const ctx = await browser.newContext({ storageState: studentAState });
    const page = await ctx.newPage();
    await page.goto(`/academy/billing/invoices/${invB!.id}`);
    await expect(page.getByRole("heading", { name: /Academy fee invoice/i })).toHaveCount(0);
    await ctx.close();
  });

  test("combined account reaches academy dashboard and store downloads", async ({ browser }) => {
    const bothState = loadStoredState("both");
    const ctx = await browser.newContext({ storageState: bothState });
    const page = await ctx.newPage();
    await page.goto("/academy/dashboard");
    expect(page.url()).toContain("/academy/dashboard");
    await page.goto("/store/account?section=downloads");
    expect(page.url()).toContain("section=downloads");
    await ctx.close();
  });
});