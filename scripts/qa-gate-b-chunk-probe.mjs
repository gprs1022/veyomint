/** Gate B: probe pages and a sample Next.js chunk from running next start. */
const base = (process.env.QA_BASE_URL ?? "http://127.0.0.1:3100").replace(/\/$/, "");

async function probe() {
  const paths = ["/", "/login", "/academy", "/store"];
  const rows = [];
  for (const path of paths) {
    const res = await fetch(`${base}${path}`);
    const html = await res.text();
    const match = html.match(/src="(\/_next\/static\/chunks\/[^"]+\.js)"/);
    let chunk = null;
    if (match) {
      const cr = await fetch(`${base}${match[1]}`);
      chunk = {
        url: match[1],
        status: cr.status,
        contentType: cr.headers.get("content-type") ?? "",
      };
    }
    rows.push({
      path,
      status: res.status,
      hasNextData: html.includes("__NEXT_DATA__") || html.includes("/_next/static"),
      chunk,
    });
  }
  const live = await fetch(`${base}/api/health/live`);
  return { healthLive: live.status, rows };
}

probe()
  .then((r) => console.log(JSON.stringify(r, null, 2)))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });