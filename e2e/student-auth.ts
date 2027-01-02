import { expect, type APIRequestContext, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

export const STUDENT_EMAIL = process.env.SEED_USER_STUDENT_EMAIL ?? "student@veyomint.local";
export const STUDENT_PASSWORD = process.env.SEED_DEV_PASSWORD ?? "LocalDevOnly!2026";

export const studentAuthStoragePath = join(
  process.cwd(),
  "docs/audits/student-buyer-flow/qa-evidence/phase4/playwright-student-auth.json",
);

/** API login + persist storage so browser navigation shares the session cookie. */
export async function ensureStudentAuthStorage(request: APIRequestContext) {
  mkdirSync(dirname(studentAuthStoragePath), { recursive: true });
  const res = await request.post("/api/auth/login", {
    data: { email: STUDENT_EMAIL, password: STUDENT_PASSWORD },
  });
  expect(res.ok(), `login failed: ${res.status()} ${await res.text()}`).toBeTruthy();
  await request.storageState({ path: studentAuthStoragePath });
}

/** Sync session cookies from API context onto an open page (when storageState is not used). */
export async function attachStudentSession(page: Page, request: APIRequestContext) {
  await ensureStudentAuthStorage(request);
  const { cookies } = await request.storageState();
  await page.context().addCookies(cookies);
}