/**
 * Embeds assets/technology/tools/*.png as SVG (128×128 viewBox) and syncs to public/.
 * Marquee slugs are also copied under categories/{engineering|ai}/.
 */
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const assetsTools = path.join(root, "assets", "technology", "tools");
const publicTools = path.join(root, "public", "marketing", "technology", "tools");

const ENGINEERING_SLUGS = [
  "typescript",
  "nextjs",
  "postgresql",
  "prisma",
  "flutter",
  "kotlin",
  "nodejs",
  "rest-apis",
  "cicd",
  "shopify",
  "wordpress",
];

const AI_SLUGS = [
  "prompt-engineering",
  "rag",
  "llm-workflows",
  "embeddings",
  "guardrails",
  "claude",
  "gemini",
  "openai",
  "langchain",
  "n8n",
  "computer-vision",
  "human-in-the-loop",
];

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

function copySvg(src, dest) {
  ensureDir(path.dirname(dest));
  copyFileSync(src, dest);
}

const pngFiles = readdirSync(assetsTools).filter((f) => f.endsWith(".png"));
let written = 0;

for (const file of pngFiles) {
  const slug = file.replace(/\.png$/, "");
  const pngPath = path.join(assetsTools, file);
  const svg = pngToSvg(pngPath);
  const assetSvg = path.join(assetsTools, `${slug}.svg`);
  const publicSvg = path.join(publicTools, `${slug}.svg`);
  writeSvg(assetSvg, svg);
  writeSvg(publicSvg, svg);
  written += 1;
}

for (const slug of ENGINEERING_SLUGS) {
  const src = path.join(assetsTools, `${slug}.svg`);
  copySvg(src, path.join(assetsTools, "categories", "engineering", `${slug}.svg`));
  copySvg(src, path.join(publicTools, "categories", "engineering", `${slug}.svg`));
}

for (const slug of AI_SLUGS) {
  const src = path.join(assetsTools, `${slug}.svg`);
  copySvg(src, path.join(assetsTools, "categories", "ai", `${slug}.svg`));
  copySvg(src, path.join(publicTools, "categories", "ai", `${slug}.svg`));
}

console.log(`Synced ${written} tool icons to SVG (flat + category marquee copies).`);