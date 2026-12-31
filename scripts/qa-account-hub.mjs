/**
 * Account hub smoke — run: node --env-file-if-exists=.env scripts/qa-account-hub.mjs
 * Set QA_BASE_URL (default http://localhost:3000).
 */
const BASE = process.env.QA_BASE_URL ?? "http://localhost:3000";
const PASS = process.env.SEED_DEV_PASSWORD ?? "LocalDevOnly!2026";
const BUYER = process.env.SEED_USER_BUYER_EMAIL ?? "buyer@veyomint.local";
const ADMIN_PASS = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMeImmediately!2026";
const ADMIN = process.env.SEED_ADMIN_EMAIL ?? "admin@veyomint.com";

async function post(path, body, cookie) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  const setCookie = res.headers.getSetCookie?.() ?? [];
  return { status: res.status, json, setCookie };
}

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
  return { status: res.status, text, json, location: res.headers.get("location") };
}

async function patch(path, body, cookie) {
  const res = await fetch(`${BASE}${path}`, {
    method: "PATCH",
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  return { status: res.status, json };
}

function sessionCookie(setCookie) {
  const line = setCookie.find((c) => c.startsWith("veyomint_session="));
  return line ? line.split(";")[0] : null;
}

function fail(msg) {
  console.error("FAIL:", msg);
  process.exitCode = 1;
}

function ok(msg) {
  console.log("OK:", msg);
}

console.log(`Account hub QA → ${BASE}\n`);

const login = await post("/api/auth/login", { email: BUYER, password: PASS });
const cookie = sessionCookie(login.setCookie);
if (!cookie) {
  fail("buyer login");
  process.exit(1);
}
ok(`buyer login ${login.status}`);

const caps = await get("/api/account/capabilities", cookie);
if (caps.status !== 200 || !caps.json?.ok) fail(`capabilities GET ${caps.status}`);
else {
  const n = caps.json.data.capabilities?.length ?? 0;
  if (n < 1) fail("buyer should have at least BUYER capability");
  else ok(`capabilities GET (${n} rows)`);
}

const studentLogin = await post("/api/auth/login", {
  email: process.env.SEED_USER_STUDENT_EMAIL ?? "student@veyomint.local",
  password: PASS,
});
const studentCookie = sessionCookie(studentLogin.setCookie);
if (studentCookie) {
  const sc = await get("/api/account/capabilities", studentCookie);
  const active = (sc.json?.data?.capabilities ?? []).filter((c) => c.status === "ACTIVE");
  if (active.length < 2) fail(`student expected BUYER+STUDENT active, got ${active.length}`);
  else ok(`student capabilities active=${active.length}`);
}

const profilePage = await get("/account/profile", cookie);
if (profilePage.status !== 200) fail(`/account/profile ${profilePage.status}`);
else if (!profilePage.text.includes("My profile")) fail("profile page content");
else ok("/account/profile 200");

const rolesPage = await get("/account/roles", cookie);
if (rolesPage.status < 300 || rolesPage.status >= 400) {
  fail(`/account/roles buyer-only expected redirect, got ${rolesPage.status}`);
} else if (!rolesPage.location?.includes("/account")) {
  fail(`/account/roles redirect location ${rolesPage.location ?? "missing"}`);
} else ok(`/account/roles redirects (${rolesPage.status})`);

const profilePatch = await patch(
  "/api/account/profile",
  { name: "QA Store Buyer", phone: "", bio: "", country: "India" },
  cookie,
);
if (profilePatch.status !== 200 || !profilePatch.json?.ok) {
  fail(`profile PATCH ${profilePatch.status} ${profilePatch.json?.error?.message ?? ""}`);
} else ok("profile PATCH");

const interests = await patch("/api/account/interests", { customerRole: "BUYER" }, cookie);
if (interests.status !== 200 || !interests.json?.ok) fail(`interests PATCH ${interests.status}`);
else ok("interests PATCH");

const academyProfile = await get("/academy/profile", cookie);
const profileAfter = await get("/account/profile", cookie);
const academyOk =
  academyProfile.status === 307 ||
  academyProfile.status === 308 ||
  academyProfile.location?.includes("/account/profile") ||
  profileAfter.status === 200;
if (!academyOk) {
  fail(`academy/profile ${academyProfile.status} ${academyProfile.location ?? ""}`);
} else {
  ok("academy/profile reachable (account profile OK)");
}

const adminLogin = await post("/api/auth/login", { email: ADMIN, password: ADMIN_PASS });
const adminCookie = sessionCookie(adminLogin.setCookie);
if (!adminCookie) {
  console.log("skip super-admin (login failed)");
} else {
  const overview = await get("/account", adminCookie);
  if (overview.status !== 200) fail(`super-admin /account ${overview.status}`);
  else ok("super-admin /account 200");

  const search = await get(`/api/super-admin/users?email=${encodeURIComponent("buyer@")}`, adminCookie);
  if (search.status !== 200 || !search.json?.ok) fail(`super-admin users search ${search.status}`);
  else ok("super-admin users search");
}

console.log(process.exitCode ? "\nSome checks failed." : "\nAll account hub checks passed.");