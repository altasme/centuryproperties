// Builds responsive WebP images in public/images and src/content/media.generated.json.
// Usage: IMG_SRC=<extraction folder> [ONLY=id1,id2] node scripts/process-images.mjs
// ONLY rebuilds just those ids and merges them into the existing media.generated.json.
import sharp from "sharp";
import { mkdir, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { IMAGES } from "./image-manifest.mjs";

const SRC = process.env.IMG_SRC;
if (!SRC) { console.error("Set IMG_SRC to the folder made by scripts/extract-images.sh"); process.exit(1); }
const OUT = "public/images";
const WIDTHS = [480, 768, 1200, 1920];
await mkdir(OUT, { recursive: true });

const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(",")) : null;
const media = [];
for (const img of IMAGES) {
  if (ONLY && !ONLY.has(img.id)) continue;
  const file = path.join(SRC, img.src);
  await access(file);
  let pipeline = sharp(file).rotate().toColourspace("srgb");
  if (img.mask) {
    const meta = await sharp(file).metadata();
    const mask = await sharp(path.join(SRC, img.mask)).resize(meta.width, meta.height, { fit: "fill" }).greyscale().toBuffer();
    const withAlpha = await sharp(file).toColourspace("srgb").removeAlpha().joinChannel(mask).png().toBuffer();
    pipeline = sharp(withAlpha).flatten({ background: "#ffffff" });
  }
  if (img.category === "floor_plan") {
    // Some plans sit on a black page fill outside the soft mask: trim it, then pad white.
    const flat = await pipeline.flatten({ background: "#ffffff" }).png().toBuffer();
    pipeline = sharp(await sharp(flat).trim({ background: "#000000", threshold: 40 }).png().toBuffer())
      .extend({ top: 16, bottom: 16, left: 16, right: 16, background: "#ffffff" });
  }
  const base = await pipeline.toBuffer({ resolveWithObject: true });
  const { width, height } = base.info;
  const widths = WIDTHS.filter((w) => w < width);
  if (widths.length < WIDTHS.length) widths.push(Math.min(width, 1920));
  const uniq = [...new Set(widths)].sort((a, b) => a - b);
  for (const w of uniq) {
    await sharp(base.data).resize({ width: w, withoutEnlargement: true })
      .webp({ quality: img.quality ?? (img.category === "floor_plan" ? 86 : 74), effort: 5 })
      .toFile(path.join(OUT, `${img.id}-${w}.webp`));
  }
  const ratio = height / width;
  media.push({
    id: img.id, project: img.project, category: img.category, alt: img.alt,
    caption: img.caption ?? null, source: img.source,
    width: uniq.at(-1), height: Math.round(uniq.at(-1) * ratio), widths: uniq,
  });
  console.log(img.id, uniq.join(","));
}
if (ONLY) {
  const { readFile } = await import("node:fs/promises");
  const existing = JSON.parse(await readFile("src/content/media.generated.json", "utf8"));
  const byId = new Map(existing.map((m) => [m.id, m]));
  for (const m of media) byId.set(m.id, m);
  media.length = 0; media.push(...byId.values()); // existing ids keep their order, new ids are appended
}
await writeFile("src/content/media.generated.json", JSON.stringify(media, null, 2) + "\n");
console.log(`done: ${media.length} images`);
