import { readFileSync } from "node:fs";
import { join } from "node:path";

const dir = join(process.cwd(), "docs/audits/student-buyer-flow/qa-evidence/phase4-fixtures");
const files = ["invoice-a4.pdf", "receipt-a4.pdf", "billing-summary-multipage.pdf"];

function countPages(buf) {
  const s = buf.toString("latin1");
  const matches = s.match(/\/Type\s*\/Page[^s]/g);
  return matches ? matches.length : null;
}

const out = {};
for (const name of files) {
  const path = join(dir, name);
  const buf = readFileSync(path);
  out[name] = { bytes: buf.length, estimatedPages: countPages(buf) };
}
console.log(JSON.stringify(out, null, 2));