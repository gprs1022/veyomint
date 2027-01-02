import "dotenv/config";

const base = (process.env.QA_BASE_URL ?? "http://127.0.0.1:3101").replace(/\/$/, "");

async function main() {
  const routes = ["/academy", "/store/shop", "/academy/courses/razorpay-live-test-1-inr", "/store/shop/razorpay-live-test-1-inr", "/team"];
  const out = {};
  for (const path of routes) {
    const res = await fetch(`${base}${path}`, { redirect: "follow" });
    const html = await res.text();
    out[path] = {
      status: res.status,
      listsLiveTest: /Razorpay Live Test/i.test(html),
      hasVeyomintLinkedIn: /linkedin\.com\/company\/veyomint/i.test(html),
      hasGprstechLinkedIn: /linkedin\.com\/company\/gprstech/i.test(html),
    };
  }
  console.log(JSON.stringify({ base, timestamp: new Date().toISOString(), routes: out }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});