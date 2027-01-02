/**
 * HTTP-only staging prep checks (no Playwright browsers required).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const base = (process.env.QA_BASE_URL ?? "http://127.0.0.1:3101").replace(/\/$/, "");
const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const password = process.env.SEED_DEV_PASSWORD ?? "LocalDevOnly!2026";

async function login(email) {
  const res = await fetch(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const cookie = res.headers.getSetCookie?.().join("; ") ?? "";
  return { ok: res.ok, status: res.status, cookie };
}

async function main() {
  const academyHtml = await (await fetch(`${base}/academy`)).text();
  const shopHtml = await (await fetch(`${base}/store/shop`)).text();
  const catalog = {
    academyListsLiveTest: /Razorpay Live Test/i.test(academyHtml),
    storeListsLiveTest: /Razorpay Live Test/i.test(shopHtml),
  };

  const student = await login("student@veyomint.local");
  let workspace = { status: null, finalUrl: null };
  if (student.ok) {
    const res = await fetch(
      `${base}/academy/dashboard/2d-character-animation-fundamentals`,
      { headers: { cookie: student.cookie }, redirect: "manual" },
    );
    workspace = {
      status: res.status,
      location: res.headers.get("location"),
      followStatus: null,
    };
    const follow = await fetch(
      `${base}/academy/dashboard/2d-character-animation-fundamentals`,
      { headers: { cookie: student.cookie }, redirect: "follow" },
    );
    workspace.followStatus = follow.status;
    workspace.finalUrl = follow.url;
    const html = await follow.text();
    workspace.hasWorkspaceLoader =
      html.includes("Loading course workspace") ||
      html.includes("Continue learning") ||
      html.includes("Upcoming Regular Classes");
  }

  const buyer = await login("buyer@veyomint.local");
  let unauthorizedWorkspace = null;
  if (buyer.ok) {
    const res = await fetch(`${base}/api/academy/courses/2d-character-animation-fundamentals/workspace`, {
      headers: { cookie: buyer.cookie },
    });
    unauthorizedWorkspace = { status: res.status };
  }

  const out = {
    timestamp: new Date().toISOString(),
    base,
    catalog,
    workspace,
    unauthorizedWorkspace,
    razorpayKeyMode: (() => {
      const id = process.env.RAZORPAY_KEY_ID ?? "";
      if (id.startsWith("rzp_test_")) return "test";
      if (id.startsWith("rzp_live_")) return "live";
      return id ? "unknown" : "unset_in_process_env";
    })(),
  };

  const outDir = join(repoRoot, "docs/audits/student-buyer-flow/qa-evidence/staging-prep");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "staging-prep-http-verify.json"), `${JSON.stringify(out, null, 2)}\n`, "utf8");
  console.log(JSON.stringify(out, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});