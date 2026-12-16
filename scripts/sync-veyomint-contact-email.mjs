/**
 * Set public contact email to veyomint@gmail.com in production (site settings + products).
 * Usage:
 *   $env:NEXT_PUBLIC_APP_URL="https://veyomint.com"
 *   $env:SEED_ADMIN_EMAIL="admin@veyomint.com"
 *   $env:SEED_ADMIN_PASSWORD="..."
 *   node scripts/sync-veyomint-contact-email.mjs
 */
const CONTACT_EMAIL = "veyomint@gmail.com";

const baseUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
const email = process.env.SEED_ADMIN_EMAIL;
const password = process.env.SEED_ADMIN_PASSWORD;

if (!email || !password) {
  console.error("Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD.");
  process.exit(1);
}

function cookieHeaderFromSetCookie(setCookie) {
  if (!setCookie) return "";
  const parts = Array.isArray(setCookie) ? setCookie : [setCookie];
  return parts.map((line) => line.split(";")[0]).join("; ");
}

async function login() {
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const loginJson = await loginRes.json().catch(() => ({}));
  if (!loginRes.ok || !loginJson.ok) {
    console.error("Login failed:", loginJson?.error?.message ?? loginRes.status);
    process.exit(1);
  }
  const cookie = cookieHeaderFromSetCookie(loginRes.headers.getSetCookie?.() ?? loginRes.headers.get("set-cookie"));
  if (!cookie) {
    console.error("No session cookie from login.");
    process.exit(1);
  }
  return cookie;
}

async function main() {
  const cookie = await login();

  const settingsRes = await fetch(`${baseUrl}/api/admin/settings`, {
    headers: { Cookie: cookie },
    cache: "no-store",
  });
  const settingsJson = await settingsRes.json();
  const contactRow = (settingsJson.data?.items ?? []).find((i) => i.key === "contact");
  const prevContact =
    contactRow?.value && typeof contactRow.value === "object" ? contactRow.value : {};

  const contactPut = await fetch(`${baseUrl}/api/admin/settings`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({
      key: "contact",
      value: { ...prevContact, businessEmail: CONTACT_EMAIL },
    }),
  });
  const contactJson = await contactPut.json();
  if (!contactPut.ok || !contactJson.ok) {
    console.error("Failed contact settings:", contactJson?.error?.message);
    process.exit(1);
  }
  console.log(`Updated site contact businessEmail -> ${CONTACT_EMAIL}`);

  const listRes = await fetch(`${baseUrl}/api/admin/products?limit=50`, {
    headers: { Cookie: cookie },
    cache: "no-store",
  });
  const listJson = await listRes.json();
  if (!listRes.ok || !listJson.ok) {
    console.error("Failed to list products:", listJson?.error?.message);
    process.exit(1);
  }

  for (const product of listJson.data?.items ?? []) {
    const privacyPolicy =
      product.privacyPolicy && typeof product.privacyPolicy === "object"
        ? { ...product.privacyPolicy, contactEmail: CONTACT_EMAIL }
        : { contactEmail: CONTACT_EMAIL };

    const payload = { ...product, supportEmail: CONTACT_EMAIL, privacyPolicy };
    delete payload.id;
    delete payload.createdAt;
    delete payload.updatedAt;

    const res = await fetch(`${baseUrl}/api/admin/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      console.error(`Failed product ${product.slug}:`, json?.error?.message ?? res.status);
      process.exit(1);
    }
    console.log(`Updated product: ${product.slug}`);
  }

  console.log("Done. cms:settings and product caches revalidated.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});