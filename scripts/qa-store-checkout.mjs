import { PrismaClient } from "@prisma/client";

const base = process.env.QA_BASE_URL ?? "http://localhost:3000";
const prisma = new PrismaClient();

const asset = await prisma.storeAsset.findFirst({
  where: { status: "PUBLISHED" },
  select: { id: true, title: true, priceMinor: true },
});
if (!asset) {
  console.log("FAIL: no published store assets");
  process.exit(1);
}

const loginRes = await fetch(`${base}/api/auth/login`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    email: process.env.SEED_USER_BUYER_EMAIL ?? "buyer@veyomint.local",
    password: process.env.SEED_DEV_PASSWORD ?? "LocalDevOnly!2026",
  }),
});
const loginJson = await loginRes.json();
const cookie = (loginRes.headers.getSetCookie?.() ?? [])
  .find((c) => c.startsWith("veyomint_session="))
  ?.split(";")[0];
if (!cookie) {
  console.log("FAIL: buyer login", loginJson);
  process.exit(1);
}

const checkoutRes = await fetch(`${base}/api/store/checkout`, {
  method: "POST",
  headers: { "content-type": "application/json", cookie },
  body: JSON.stringify({
    assetIds: [asset.id],
    idempotencyKey: `vst_qa_${Date.now()}`,
    buyerFirstName: "QA",
    buyerLastName: "Buyer",
    buyerEmail: "buyer@veyomint.local",
    buyerPhone: "9876543210",
    acceptTerms: true,
  }),
});
const checkoutJson = await checkoutRes.json();
console.log("asset:", asset.title, asset.priceMinor);
console.log("checkout HTTP:", checkoutRes.status);
console.log("checkout message:", checkoutJson?.error?.message ?? checkoutJson?.data?.providerOrderId ?? "ok");
if (checkoutJson?.data?.publicKeyId) {
  console.log("razorpay key prefix:", checkoutJson.data.publicKeyId.slice(0, 12));
}
await prisma.$disconnect();