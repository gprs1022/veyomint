/**
 * Local HTML timing baseline (not browser LCP). Use production server:
 *   npm run build && npm run start
 *   node scripts/perf-html-baseline.mjs
 */
const BASE = process.env.PERF_BASE_URL?.trim() || "http://localhost:3000";
const ROUTES = ["/", "/services/technology", "/services/creative", "/academy"];
const REPEATS = 3;

function extractJsBytes(html) {
  const re = /\/_next\/static\/chunks\/[^"']+\.js/g;
  const urls = html.match(re) ?? [];
  return new Set(urls).size;
}

async function measure(path) {
  const url = `${BASE}${path}`;
  const start = performance.now();
  const res = await fetch(url, { headers: { Accept: "text/html" } });
  const ttfb = performance.now() - start;
  const html = await res.text();
  const total = performance.now() - start;
  return {
    status: res.status,
    ttfbMs: Math.round(ttfb),
    totalMs: Math.round(total),
    jsChunks: extractJsBytes(html),
    htmlKiB: Math.round((html.length / 1024) * 10) / 10,
  };
}

async function median(nums) {
  const sorted = [...nums].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

console.log(`Base: ${BASE} (${process.env.NODE_ENV ?? "unknown"})\n`);

for (const route of ROUTES) {
  const runs = [];
  for (let i = 0; i < REPEATS; i += 1) {
    runs.push(await measure(route));
  }
  const ok = runs.filter((r) => r.status === 200);
  const row = {
    route,
    medianTtfbMs: ok.length ? await median(ok.map((r) => r.ttfbMs)) : null,
    medianTotalMs: ok.length ? await median(ok.map((r) => r.totalMs)) : null,
    jsChunkRefs: ok[0]?.jsChunks ?? 0,
    statuses: runs.map((r) => r.status).join(","),
  };
  console.log(row);
}