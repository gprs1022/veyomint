/**
 * Staging-prep local verifications: consent overlap probe, nested main, workspace path.
 * Usage: BASE_URL=http://127.0.0.1:3101 node scripts/qa-staging-prep-verify.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const baseUrl = (process.env.BASE_URL ?? "http://127.0.0.1:3101").replace(/\/$/, "");
const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const authDir = join(repoRoot, "playwright/.auth");
const gtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim() || "GTM-STAGING-QA";

function rectsOverlap(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

async function consentProbe(page, viewport, label) {
  await page.setViewportSize(viewport);
  await page.goto(`${baseUrl}/academy`, { waitUntil: "networkidle" });
  await page.evaluate((id) => {
    try {
      localStorage.removeItem("veyomint_analytics_consent");
    } catch {
      /* ignore */
    }
    if (!document.querySelector("[data-gtm-qa-hack]")) {
      const meta = document.createElement("meta");
      meta.setAttribute("data-gtm-qa-hack", id);
      document.head.appendChild(meta);
    }
  }, gtmId);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForTimeout(500);

  const banner = page.locator(".analytics-consent-banner");
  const visible = await banner.isVisible().catch(() => false);

  let overlap = null;
  if (visible) {
    const data = await page.evaluate(() => {
      const banner = document.querySelector(".analytics-consent-banner");
      const heroEyebrow = document.querySelector('[class*="eyebrow"], .academy-hero-eyebrow, [data-academy-hero] p');
      const h1 = document.querySelector("h1");
      const rect = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { top: r.top, left: r.left, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
      };
      return {
        banner: rect(banner),
        eyebrow: rect(heroEyebrow),
        h1: rect(h1),
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      };
    });
    const b = data.banner;
    overlap = {
      scrollOverflow: data.scrollWidth > data.innerWidth + 1,
      overlapsEyebrow: b && data.eyebrow ? rectsOverlap(b, data.eyebrow) : null,
      overlapsH1: b && data.h1 ? rectsOverlap(b, data.h1) : null,
      bannerRect: data.banner,
    };
  }

  const shot = join(repoRoot, `docs/audits/student-buyer-flow/qa-evidence/staging-prep/consent-${label}.png`);
  await page.screenshot({ path: shot, fullPage: false });
  return { viewport: label, bannerVisible: visible, overlap, screenshot: shot.replace(repoRoot + "\\", "").replace(repoRoot + "/", "") };
}

async function nestedMainCheck(browser, storageStatePath) {
  const context = await browser.newContext({ storageState: storageStatePath });
  const p = await context.newPage();
  await p.goto(`${baseUrl}/store/account`, { waitUntil: "domcontentloaded" });
  const nestedMains = await p.locator("main").count();
  await context.close();
  return nestedMains;
}

async function workspaceCheck(browser, storageStatePath) {
  const context = await browser.newContext({ storageState: storageStatePath });
  const p = await context.newPage();
  const path = "/academy/dashboard/2d-character-animation-fundamentals";
  await p.goto(`${baseUrl}${path}`, { waitUntil: "domcontentloaded" });
  const finalPath = new URL(p.url()).pathname;
  const hasWorkspace = (await p.locator("[data-student-workspace-interactive]").count()) > 0;
  const chunkErrors = [];
  p.on("pageerror", (e) => {
    if (/ChunkLoadError/i.test(e.message)) chunkErrors.push(e.message);
  });
  await p.waitForTimeout(800);
  await context.close();
  return { requested: path, finalPath, workspaceOpen: finalPath.includes("/academy/dashboard/"), hasInteractiveLoader: hasWorkspace, chunkLoadErrors: chunkErrors };
}

async function main() {
  mkdirSync(join(repoRoot, "docs/audits/student-buyer-flow/qa-evidence/staging-prep"), { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage();

  // Force analytics config in layout requires GTM in env at build time; probe DOM if banner exists.
  const consent = [];
  for (const [label, vp] of [
    ["320", { width: 320, height: 812 }],
    ["375", { width: 375, height: 812 }],
    ["390", { width: 390, height: 812 }],
    ["desktop", { width: 1440, height: 900 }],
  ]) {
    consent.push(await consentProbe(page, vp, label));
  }

  const studentAuth = join(authDir, "storage-student.json");
  let nestedMains = null;
  let workspace = null;
  try {
    nestedMains = await nestedMainCheck(browser, studentAuth);
    workspace = await workspaceCheck(browser, studentAuth);
  } catch (err) {
    nestedMains = { error: "missing playwright/.auth/storage-student.json" };
    workspace = { error: String(err) };
  }

  await browser.close();

  const out = {
    timestamp: new Date().toISOString(),
    baseUrl,
    consentNote:
      "Banner visible only when NEXT_PUBLIC_GTM_ID (or GA) is set at build/runtime. Overlap flags use eyebrow/h1 geometry when banner renders.",
    consent,
    storeAccountNestedMainCount: nestedMains,
    courseWorkspace: workspace,
  };

  const outPath = join(repoRoot, "docs/audits/student-buyer-flow/qa-evidence/staging-prep/staging-prep-verify.json");
  writeFileSync(outPath, `${JSON.stringify(out, null, 2)}\n`, "utf8");
  console.log(`[qa-staging-prep] Wrote ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});