import { request as playwrightRequest } from "@playwright/test";
import { ensureStudentAuthStorage } from "./student-auth";

export default async function globalSetup() {
  const baseURL = process.env.QA_BASE_URL ?? "http://127.0.0.1:3100";
  const ctx = await playwrightRequest.newContext({ baseURL });
  await ensureStudentAuthStorage(ctx);
  await ctx.dispose();
}