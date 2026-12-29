/**
 * Embeds assets/creative/tools/*.png as SVG (128×128 viewBox) and syncs to public/.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const assetsTools = path.join(root, "assets", "creative", "tools");
const publicTools = path.join(root, "public", "marketing", "creative", "tools");

function pngToSvg(pngPath) {
  const buf = readFileSync(pngPath);
  const b64 = buf.toString("base64");
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" role="img" aria-hidden="true">
  <image width="128" height="128" href="data:image/png;base64,${b64}"/>
</svg>
`;
}

function ensureDir(dir) {
  mkdirSync(dir, { recursive: true });
}

function writeSvg(dest, svg) {
  ensureDir(path.dirname(dest));
  writeFileSync(dest, svg, "utf8");
}

const pngFiles = readdirSync(assetsTools).filter((f) => f.endsWith(".png"));
let written = 0;

for (const file of pngFiles) {
  const slug = file.replace(/\.png$/, "");
  const pngPath = path.join(assetsTools, file);
  const svg = pngToSvg(pngPath);
  writeSvg(path.join(assetsTools, `${slug}.svg`), svg);
  writeSvg(path.join(publicTools, `${slug}.svg`), svg);
  written += 1;
}

console.log(`Synced ${written} creative tool icons to SVG.`);