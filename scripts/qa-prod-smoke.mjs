/**
 * Production smoke (read-only + auth probes). Run: node scripts/qa-prod-smoke.mjs
 * Does not print passwords; set QA_* env vars locally.
 */
const BASE = process.env.QA_BASE_URL ?? "https://veyomint.com";

const accounts = [
  { label: "SUPER_ADMIN", email: process.env.SEED_ADMIN_EMAIL ?? "admin@veyomint.com", password: process.env.SEED_ADMIN_PASSWORD },
  { label: "ACADEMY_ADMIN", email: process.env.SEED_ACADEMY_ADMIN_EMAIL ?? "academy-admin@veyomint.local", password: process.env.SEED_DEV_PASSWORD ?? "LocalDevOnly!2026" },
  { label: "USER_BUYER", email: process.env.SEED_USER_BUYER_EMAIL ?? "buyer@veyomint.local", password: process.env.SEED_DEV_PASSWORD ?? "LocalDevOnly!2026" },
  { label: "USER_STUDENT", email: process.env.SEED_USER_STUDENT_EMAIL ?? "student@veyomint.local", password: process.env.SEED_DEV_PASSWORD ?? "LocalDevOnly!2026" },
  { label: "USER_BOTH", email: process.env.SEED_USER_BOTH_EMAIL ?? "both@veyomint.local", password: process.env.SEED_DEV_PASSWORD ?? "LocalDevOnly!2026" },
];

async function get(path, cookie) {
  const res = await fetch(`${BASE}${path}`, {
    headers: cookie ? { cookie } : {},
    redirect: "manual",
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* html */
  }
  return { status: res.status, json, text: text.slice(0, 120), headers: res.headers };
}

async function post(path, body, cookie) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(cookie ? { cookie } : {}),
    },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  const setCookie = res.headers.getSetCookie?.() ?? [];
  return { status: res.status, json, setCookie };
}

function sessionCookie(setCookie) {
  const line = setCookie.find((c) => c.startsWith("veyomint_session="));
  if (!line) return null;
  return line.split(";")[0];
}

console.log(`QA smoke → ${BASE}\n`);

const live = await get("/api/health/live");
console.log("health/live", live.status, live.json?.data?.status);

const ready = await get("/api/health/ready");
console.log("health/ready", ready.status, ready.json?.data?.database);

const adminNoAuth = await get("/api/admin/overview");
console.log("GET /api/admin/overview (no cookie)", adminNoAuth.status);

const saNoAuth = await get("/api/super-admin/overview");
console.log("GET /api/super-admin/overview (no cookie)", saNoAuth.status);

const accountPage = await get("/account");
console.log(
  "GET /account (anon)",
  accountPage.status,
  accountPage.headers.get("location")?.slice(0, 80) ?? (accountPage.status === 404 ? "NOT_DEPLOYED" : ""),
);

const registerHtml = await (await fetch(`${BASE}/register`)).text();
const registerMode = registerHtml.includes("What would you like to do")
  ? registerHtml.includes("Also apply as")
    ? "FINAL_interests+optional_roles"
    : "FINAL_interests"
  : "LEGACY_student_only";
console.log("register UX", registerMode);

const usersApi = await get("/api/super-admin/users?email=test");
console.log("GET /api/super-admin/users (anon)", usersApi.status);

console.log("\n--- Login matrix ---");
const results = [];
for (const acct of accounts) {
  if (!acct.password) {
    results.push({ ...acct, note: "SKIP (no password in env)" });
    continue;
  }
  const { status, json, setCookie } = await post("/api/auth/login", {
    email: acct.email,
    password: acct.password,
  });
  const cookie = sessionCookie(setCookie);
  const role = json?.data?.user?.role ?? json?.error?.code;
  const redirectTo = json?.data?.redirectTo;
  let probe = "";
  if (cookie && acct.label === "SUPER_ADMIN") {
    const o = await get("/api/super-admin/users?email=admin", cookie);
    probe = `users-search:${o.status}`;
  }
  if (cookie && acct.label === "ACADEMY_ADMIN") {
    const o = await get("/api/academy-admin/overview", cookie);
    probe = `academy-admin:${o.status}`;
  }
  if (cookie && acct.label === "USER_BOTH") {
    const page = await get("/account", cookie);
    probe = `account-page:${page.status}`;
  }
  if (cookie && acct.label.startsWith("USER")) {
    const o = await get("/api/super-admin/overview", cookie);
    probe += ` sa:${o.status}`;
  }
  results.push({
    label: acct.label,
    email: acct.email,
    loginStatus: status,
    role,
    redirectTo,
    probe,
  });
}

for (const r of results) {
  console.log(
    `${r.label.padEnd(14)} ${r.email} → login ${r.loginStatus} role=${r.role ?? r.note} redirect=${r.redirectTo ?? "-"} ${r.probe ?? ""}`,
  );
}

console.log("\nDone.");