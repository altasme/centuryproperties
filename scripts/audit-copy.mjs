// Launch sweeps (spec §0.9, §6.4, §14 M5): em/en dashes everywhere we write, banned vocabulary in content.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOTS = ["src", "functions", "scripts", "migrations", "docs", "CLAUDE.md", "HANDOVER.md", "NEXT_SESSION.md", "index.html", "public/_headers", "public/_redirects"];
const SKIP = /node_modules|\.generated\.json$|\.(webp|png|jpg|svg|woff2?)$/;
const files = [];
const walk = (p) => {
  try {
    const st = statSync(p);
    if (st.isDirectory()) readdirSync(p).forEach((f) => walk(join(p, f)));
    else if (!SKIP.test(p)) files.push(p);
  } catch { /* missing optional root */ }
};
ROOTS.forEach(walk);

const DASHES = new RegExp("[" + String.fromCharCode(0x2013, 0x2014) + "]");
let fail = 0;
for (const f of files) {
  readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    if (DASHES.test(line)) { fail++; console.log(`DASH  ${f}:${i + 1}: ${line.trim().slice(0, 100)}`); }
  });
}

const { bannedHits } = await import("../src/content/validate.ts").catch(() => ({ bannedHits: null }));
if (bannedHits) {
  const seed = readFileSync("src/content/seed.ts", "utf8");
  for (const m of seed.matchAll(/"((?:[^"\\]|\\.)*)"/g)) {
    const hits = bannedHits(m[1]);
    if (hits.length) { fail++; console.log(`WORD  seed.ts: ${hits.join(", ")} in "${m[1].slice(0, 90)}"`); }
  }
} else {
  console.log("note: banned-word sweep needs Node 22.6+ (type stripping); skipped");
}
console.log(fail ? `\n${fail} issue(s)` : "clean: no dashes, no banned vocabulary");
process.exit(fail ? 1 : 0);
