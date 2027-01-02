import { readFileSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import {
  expect,
  test,
  request as playwrightRequest,
  type APIRequestContext,
  type BrowserContextOptions,
} from "@playwright/test";

const INVENTORY_PATH = join(
  process.cwd(),
  "docs/audits/student-buyer-flow/qa-evidence/phase4-fixtures/fixture-inventory.json",
);
const inventory = JSON.parse(readFileSync(INVENTORY_PATH, "utf8")) as {
  users: {
    studentA: { email: string };
    studentB: { email: string };
    buyer: { email: string };
    passwordRotate: { email: string };
  };
  invoices: { id: string; invoiceNumber: string; userId: string }[];
  academyOrder: { id: string; ownerUserId: string };
  storeLicense: { id: string } | null;
};

const DEV_PASSWORD = process.env.SEED_DEV_PASSWORD ?? "LocalDevOnly!2026";
const STUDENT_A = inventory.users.studentA.email;
const STUDENT_B = inventory.users.studentB.email;
const invoiceA = inventory.invoices.find((i) => i.invoiceNumber.endsWith("INV-A-001"))!;
const invoiceB = inventory.invoices.find((i) => i.invoiceNumber.endsWith("INV-B-001"))!;
const evidenceDir = join(process.cwd(), "docs/audits/student-buyer-flow/qa-evidence/phase4-fixtures");
const baseURL = () => process.env.QA_BASE_URL ?? "http://127.0.0.1:3100";

let studentAState: BrowserContextOptions["storageState"];
let studentBState: BrowserContextOptions["storageState"];
let buyerState: BrowserContextOptions["storageState"];

async function loginEmail(request: APIRequestContext, email: string, password: string) {
  const res = await request.post("/api/auth/login", {
    data: { email, password },
  });
  expect(res.ok(), `login ${email}: ${res.status()} ${await res.text()}`).toBeTruthy();
}

test.beforeAll(async () => {
  async function authState(email: string) {
    const ctx = await playwrightRequest.newContext({ baseURL: baseURL() });
    await loginEmail(ctx, email, DEV_PASSWORD);
    const state = await ctx.storageState();
    await ctx.dispose();
    return state;
  }
  studentAState = await authState(STUDENT_A);
  studentBState = await authState(STUDENT_B);
  buyerState = await authState(inventory.users.buyer.email);
});

test.describe.configure({ mode: "serial" });
test.setTimeout(120_000);

test.describe("Phase 4 — cross-user documents", () => {
  test("student A views own invoice", async ({ browser }) => {
    const ctx = await browser.newContext({ storageState: studentAState });
    const page = await ctx.newPage();
    const res = await page.goto(`/academy/billing/invoices/${invoiceA.id}`);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { name: /Academy fee invoice/i })).toBeVisible();
    await expect(page.getByText(invoiceA.invoiceNumber)).toBeVisible();
    await ctx.close();
  });

  test("student A cannot view student B invoice", async ({ browser }) => {
    const ctx = await browser.newContext({ storageState: studentAState });
    const page = await ctx.newPage();
    await page.goto(`/academy/billing/invoices/${invoiceB.id}`);
    await expect(page.getByRole("heading", { name: /Academy fee invoice/i })).toHaveCount(0);
    await expect(page.getByText(/not found|could not be found/i)).toBeVisible();
    await ctx.close();
  });

  test("student B views own invoice", async ({ browser }) => {
    const ctx = await browser.newContext({ storageState: studentBState });
    const page = await ctx.newPage();
    await page.goto(`/academy/billing/invoices/${invoiceB.id}`);
    await expect(page.getByRole("heading", { name: /Academy fee invoice/i })).toBeVisible();
    await ctx.close();
  });

  test("student A views own payment receipt", async ({ browser }) => {
    const ctx = await browser.newContext({ storageState: studentAState });
    const page = await ctx.newPage();
    await page.goto(`/academy/billing/receipts/${inventory.academyOrder.id}`);
    await expect(page.getByRole("heading", { name: /Course payment receipt/i })).toBeVisible();
    await ctx.close();
  });

  test("student B cannot view student A receipt", async ({ browser }) => {
    const ctx = await browser.newContext({ storageState: studentBState });
    const page = await ctx.newPage();
    await page.goto(`/academy/billing/receipts/${inventory.academyOrder.id}`);
    await expect(page.getByRole("heading", { name: /Course payment receipt/i })).toHaveCount(0);
    await ctx.close();
  });
});

test.describe("Phase 4 — populated billing", () => {
  test("billing summary lists populated rows", async ({ browser }) => {
    const ctx = await browser.newContext({ storageState: studentAState });
    const page = await ctx.newPage();
    await page.goto("/academy/billing");
    await expect(page.getByText(invoiceA.invoiceNumber)).toBeVisible();
    await page.screenshot({ path: join(evidenceDir, "billing-summary-screen.png"), fullPage: true });
    await ctx.close();
  });

  test("A4 PDFs — invoice, receipt, billing summary", async ({ browser }) => {
    const ctx = await browser.newContext({ storageState: studentAState });
    const page = await ctx.newPage();
    await page.emulateMedia({ media: "print" });

    await page.goto(`/academy/billing/invoices/${invoiceA.id}`);
    await page.pdf({ path: join(evidenceDir, "invoice-a4.pdf"), format: "A4", printBackground: true });

    await page.goto(`/academy/billing/receipts/${inventory.academyOrder.id}`);
    await page.pdf({ path: join(evidenceDir, "receipt-a4.pdf"), format: "A4", printBackground: true });

    await page.goto("/academy/billing");
    await page.pdf({ path: join(evidenceDir, "billing-summary-multipage.pdf"), format: "A4", printBackground: true });
    await ctx.close();
  });
});

test.describe("Phase 4 — store license access", () => {
  test.skip(!inventory.storeLicense, "no store license fixture");

  test("buyer downloads UI and student denied on license API", async ({ browser }) => {
    const buyerCtx = await browser.newContext({ storageState: buyerState });
    const buyerPage = await buyerCtx.newPage();
    await buyerPage.goto("/store/account?section=downloads");
    await expect(buyerPage.locator("#store-downloads")).toBeVisible();
    await buyerCtx.close();

    const studentReq = await playwrightRequest.newContext({ storageState: studentAState, baseURL: baseURL() });
    const denied = await studentReq.get(`/api/store/download/${inventory.storeLicense!.id}`);
    expect(denied.status()).toBeGreaterThanOrEqual(400);
    await studentReq.dispose();
  });
});

test.describe("Phase 4 — password rotate + session revoke", () => {
  const rotateEmail = inventory.users.passwordRotate.email;
  const tempPassword = `QaRotate!${Date.now().toString(36).slice(-6)}9`;

  test("password change revokes other session", async ({ browser }) => {
    const ctx1 = await browser.newContext({ baseURL: baseURL() });
    await loginEmail(ctx1.request, rotateEmail, DEV_PASSWORD);
    const ctx2 = await browser.newContext({ baseURL: baseURL() });
    await loginEmail(ctx2.request, rotateEmail, DEV_PASSWORD);

    expect((await ctx2.request.get("/api/auth/me")).ok()).toBeTruthy();

    const changeRes = await ctx1.request.post("/api/academy/student", {
      data: {
        action: "CHANGE_PASSWORD",
        data: { currentPassword: DEV_PASSWORD, newPassword: tempPassword, revokeOtherSessions: true },
      },
    });
    expect(changeRes.ok(), await changeRes.text()).toBeTruthy();

    expect((await ctx1.request.post("/api/auth/login", { data: { email: rotateEmail, password: DEV_PASSWORD } })).ok()).toBeFalsy();
    expect((await ctx2.request.get("/api/auth/me")).status()).toBe(401);
    expect((await ctx1.request.post("/api/auth/login", { data: { email: rotateEmail, password: tempPassword } })).ok()).toBeTruthy();

    await ctx1.close();
    await ctx2.close();
  });

  test.afterAll(() => {
    execFileSync("npx", ["tsx", "scripts/qa-phase4-restore-password-rotate.mjs"], {
      cwd: process.cwd(),
      stdio: "inherit",
      shell: true,
    });
  });
});