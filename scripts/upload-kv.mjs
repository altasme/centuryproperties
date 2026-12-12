// Uploads dist/ to the SITE_ASSETS KV namespace (key = path relative to dist) and removes stale keys.
// Usage: node scripts/upload-kv.mjs   (needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID)
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { execFileSync } from "node:child_process";

const DIST = "dist";
const SKIP = /^(_headers|_redirects|static-loader-data-manifest.*\.json)$/;
const files = [];
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (!SKIP.test(f)) files.push(p);
  }
})(DIST);

const entries = files.map((p) => ({ key: relative(DIST, p).split(sep).join("/"), value: readFileSync(p).toString("base64"), base64: true }));
const wrangler = (args) => execFileSync("npx", ["wrangler", ...args], { encoding: "utf8", env: { ...process.env, WRANGLER_HIDE_BANNER: "true" } });

const BATCH = 60; // keeps each request well under the bulk API size limit
for (let i = 0; i < entries.length; i += BATCH) {
  const tmp = `.kv-batch.json`;
  writeFileSync(tmp, JSON.stringify(entries.slice(i, i + BATCH)));
  wrangler(["kv", "bulk", "put", tmp, "--binding", "SITE_ASSETS", "--remote"]);
  console.log(`uploaded ${Math.min(i + BATCH, entries.length)} / ${entries.length}`);
}

const live = JSON.parse(wrangler(["kv", "key", "list", "--binding", "SITE_ASSETS", "--remote"]).replace(/^[^[]*/, ""));
const keep = new Set(entries.map((e) => e.key));
const stale = live.map((k) => k.name).filter((k) => !keep.has(k));
if (stale.length) {
  writeFileSync(".kv-batch.json", JSON.stringify(stale));
  wrangler(["kv", "bulk", "delete", ".kv-batch.json", "--binding", "SITE_ASSETS", "--remote", "--force"]);
  console.log(`removed ${stale.length} stale keys`);
}
