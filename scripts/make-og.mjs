// Builds the 1200 x 630 social share images into public/og/ (spec PH-05).
// Run by hand after the hero images or the headline change:  node scripts/make-og.mjs
// Needs Playwright (Chromium) available to Node. The generated JPGs are committed, so a normal build does not need it.
import { mkdirSync, writeFileSync, mkdtempSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const root = resolve(import.meta.dirname, "..");
const f = (p) => pathToFileURL(join(root, p)).href;
const OUT = join(root, "public/og");
mkdirSync(OUT, { recursive: true });

const fonts = `
@font-face{font-family:"Tenor Sans";src:url("${f("node_modules/@fontsource/tenor-sans/files/tenor-sans-latin-400-normal.woff2")}") format("woff2");}
@font-face{font-family:"Hanken Grotesk";font-weight:100 900;src:url("${f("node_modules/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2")}") format("woff2");}
`;
const base = `${fonts}
*{box-sizing:border-box;margin:0}
html,body{width:1200px;height:630px;overflow:hidden;background:#04473f;font-family:"Hanken Grotesk",sans-serif;color:#fff}
.card{position:relative;width:1200px;height:630px;overflow:hidden}
.plate{position:absolute;background:#fff;border-radius:8px;padding:12px 18px;display:flex;align-items:center;gap:16px}
.plate img{height:54px;width:auto;display:block}
.plate span{font-size:17px;font-weight:500;color:#56635d;line-height:1.15;padding-left:16px;border-left:1px solid #d7ded9}
.d{font-family:"Tenor Sans",serif;font-weight:400}
`;

const grain = `<div style="position:absolute;inset:0;opacity:.09;mix-blend-mode:overlay;background-image:url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22300%22><filter id=%22n%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%222%22 stitchTiles=%22stitch%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/></svg>')"></div>`;
const lockup = f("public/brand/lockup.webp");
const plate = (style) => `<div class="plate" style="${style}"><img src="${lockup}" alt=""><span>Sales Division</span></div>`;

const cards = {
  "azure-north": `
    <div class="card">
      <img src="${f("public/images/azn-hero-1672.webp")}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 40%">
      <div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(3,28,24,.92) 0%,rgba(3,28,24,.72) 38%,rgba(3,28,24,.08) 74%),linear-gradient(0deg,rgba(3,28,24,.55),transparent 45%)"></div>
      ${grain}
      ${plate("left:56px;top:48px")}
      <div style="position:absolute;left:56px;bottom:54px;width:900px;white-space:nowrap">
        <p style="font-size:30px;font-weight:600;letter-spacing:.01em;opacity:.92">San Fernando, Pampanga</p>
        <p class="d" style="font-size:112px;line-height:1.02;margin-top:10px">Azure North</p>
        <p style="font-size:31px;line-height:1.3;margin-top:20px;opacity:.95">Resort-inspired homes by Century Properties</p>
      </div>
    </div>`,
  "cerulean-residences": `
    <div class="card">
      <img src="${f("public/images/cer-hero-1920.webp")}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 50%">
      <div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(3,28,24,.92) 0%,rgba(3,28,24,.72) 38%,rgba(3,28,24,.08) 74%),linear-gradient(0deg,rgba(3,28,24,.55),transparent 45%)"></div>
      ${grain}
      ${plate("left:56px;top:48px")}
      <div style="position:absolute;left:56px;bottom:54px;width:660px">
        <p style="font-size:30px;font-weight:600;letter-spacing:.01em;opacity:.92">General Trias, Cavite</p>
        <p class="d" style="font-size:96px;line-height:1.02;margin-top:10px">Cerulean<br>Residences</p>
        <p style="font-size:31px;line-height:1.3;margin-top:20px;opacity:.95">Beach-inspired homes by Century Properties</p>
      </div>
    </div>`,
  home: `
    <div class="card">
      <img src="${f("public/images/azn-hero-1672.webp")}" style="position:absolute;left:0;top:0;width:600px;height:630px;object-fit:cover;object-position:34% 50%">
      <img src="${f("public/images/cer-hero-1920.webp")}" style="position:absolute;right:0;top:0;width:600px;height:630px;object-fit:cover;object-position:60% 50%">
      <div style="position:absolute;inset:0;background:linear-gradient(0deg,rgba(3,28,24,.88) 0%,rgba(3,28,24,.2) 46%,rgba(3,28,24,.35) 100%)"></div>
      <div style="position:absolute;left:0;right:0;top:128px;height:250px;background:radial-gradient(closest-side,rgba(3,28,24,.8),rgba(3,28,24,.55) 65%,transparent)"></div>
      <div style="position:absolute;left:598px;top:0;width:4px;height:120px;background:#fff"></div><div style="position:absolute;left:598px;top:400px;width:4px;height:230px;background:#fff"></div>
      ${grain}
      ${plate("left:50%;top:44px;transform:translateX(-50%)")}
      <p class="d" style="position:absolute;left:0;right:0;top:158px;text-align:center;font-size:78px;line-height:1.05;text-shadow:0 2px 20px rgba(0,0,0,.5)">Find a place<br>to call home.</p>
      <div style="position:absolute;left:56px;bottom:44px">
        <p class="d" style="font-size:44px;line-height:1">Azure North</p>
        <p style="font-size:24px;font-weight:600;margin-top:8px;opacity:.92">San Fernando, Pampanga</p>
      </div>
      <div style="position:absolute;right:56px;bottom:44px;text-align:right">
        <p class="d" style="font-size:44px;line-height:1">Cerulean Residences</p>
        <p style="font-size:24px;font-weight:600;margin-top:8px;opacity:.92">General Trias, Cavite</p>
      </div>
    </div>`,
};

const tmp = mkdtempSync(join(tmpdir(), "og-"));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const [name, body] of Object.entries(cards)) {
  const file = join(tmp, `${name}.html`);
  writeFileSync(file, `<!doctype html><meta charset="utf-8"><style>${base}</style>${body}`);
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
  await page.screenshot({ path: join(OUT, `${name}.jpg`), type: "jpeg", quality: 90 });
  console.log("wrote", `public/og/${name}.jpg`);
}
await browser.close();
