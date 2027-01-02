/**
 * One-shot: API login → Playwright storage JSON for student + buyer (local QA).
 * Avoids hammering /api/auth/login during Playwright runs.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const base = (process.env.QA_BASE_URL ?? "http://127.0.0.1:3100").replace(/\/$/, "");
const password = process.env.SEED_DEV_PASSWORD ?? "LocalDevOnly!2026";
const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "playwright", ".auth");

async function loginStorage(email) {
  const res = await fetch(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(`login ${email}: ${res.status}`);
  const setCookie = res.headers.getSetCookie?.() ?? [];
  const cookies = setCookie.map((line) => {
    const [pair] = line.split(";");
    const eq = pair.indexOf("=");
    return {
      name: pair.slice(0, eq),
      value: pair.slice(eq + 1),
      domain: "127.0.0.1",
      path: "/",
      expires: -1,
      httpOnly: true,
      secure: false,
      sameSite: "Lax",
    };
  });
  return { cookies, origins: [] };
}

async function main() {
  mkdirSync(outDir, { recursive: true });
  const accounts = [
    ["student", "student@veyomint.local"],
    ["buyer", "buyer@veyomint.local"],
    ["both", "both@veyomint.local"],
  ];
  for (const [slug, email] of accounts) {
    const state = await loginStorage(email);
    const path = join(outDir, `storage-${slug}.json`);
    writeFileSync(path, `${JSON.stringify(state, null, 2)}\n`);
    console.log(`[qa-phase5] wrote ${path}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});