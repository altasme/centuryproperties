import { UPLOAD_WIDTHS } from "../content/mediaUrl";

export interface Prepared { width: number; height: number; files: { w: number; blob: Blob }[]; previewUrl: string }

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/** The largest photo a person can choose, in megabytes. */
export const MAX_PHOTO_MB = 5;

/** What the gallery looks best with: landscape, 3 wide to 2 tall. */
export const GALLERY_RECOMMENDED = { width: 1920, height: 1280, shape: "3:2", minWidth: 1200 } as const;

/** Plain-language feedback about a chosen photo against the gallery recommendation. */
export function galleryFit(width: number, height: number): { good: boolean; notes: string[] } {
  const notes: string[] = [];
  const ratio = width / height;
  const closeShape = Math.abs(ratio - 1.5) <= 0.12;
  if (width < GALLERY_RECOMMENDED.minWidth) notes.push(`A little small. ${GALLERY_RECOMMENDED.minWidth} pixels across or more keeps it sharp on large screens.`);
  if (closeShape) { if (!notes.length) return { good: true, notes: ["A great fit: the shape and size match what the gallery looks best with."] }; }
  else if (ratio > 1.5) notes.push("This photo is wider than 3:2. It will show in full, though 3:2 sits neatly beside the other photos.");
  else if (ratio >= 1) notes.push("This photo is a little squarer than 3:2. It will show in full, though 3:2 sits neatly beside the other photos.");
  else notes.push("This is a tall photo. It will show in full, though landscape 3:2 sits neatly beside the other photos.");
  return { good: false, notes };
}

/** Turns a chosen photo into the sizes the website uses, right in the browser. Nothing leaves the computer until saving. */
export async function prepareImage(file: File): Promise<Prepared> {
  if (!TYPES.includes(file.type)) throw new Error("type");
  if (file.size > MAX_PHOTO_MB * 1024 * 1024) throw new Error("size");
  const bmp = await createImageBitmap(file);
  const { width, height } = bmp;
  if (width < 600 || height < 300) throw new Error("small");
  const keys = UPLOAD_WIDTHS.filter((w) => w <= width);
  const next = UPLOAD_WIDTHS.find((w) => w > width);
  const sizes: { key: number; px: number }[] = keys.map((w) => ({ key: w, px: w }));
  if (next && (!keys.length || keys[keys.length - 1] < width)) sizes.push({ key: next, px: width });
  const files: { w: number; blob: Blob }[] = [];
  for (const s of sizes) {
    const px = Math.min(s.px, width);
    const h = Math.round((height * px) / width);
    const canvas = document.createElement("canvas");
    canvas.width = px; canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bmp, 0, 0, px, h);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/webp", 0.84));
    if (!blob || blob.type !== "image/webp") throw new Error("webp");
    files.push({ w: s.key, blob });
  }
  bmp.close();
  return { width, height, files, previewUrl: URL.createObjectURL(file) };
}

export const prepareMessage = (e: unknown): string => {
  const m = e instanceof Error ? e.message : "";
  if (m === "type") return "Please choose a JPG, PNG or WebP photo.";
  if (m === "size") return `That photo is over ${MAX_PHOTO_MB} MB. Please choose a smaller one.`;
  if (m === "small") return "That photo is a little small. Please choose one that is at least 600 pixels wide.";
  if (m === "webp") return "This browser can't prepare photos. Please use Chrome, Edge or Firefox.";
  return "We couldn't open that photo. Please try another one.";
};

export async function uploadPrepared(site: string, alt: string, p: Prepared, category?: string): Promise<{ id: string }> {
  const form = new FormData();
  form.set("site", site); form.set("alt", alt); if (category) form.set("category", category); form.set("width", String(p.width)); form.set("height", String(p.height));
  for (const f of p.files) form.set(`w${f.w}`, f.blob, `${f.w}.webp`);
  const res = await fetch("/api/admin/media", { method: "POST", credentials: "same-origin", headers: { "x-requested-with": "cp-admin" }, body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const { ApiError } = await import("./api"); throw new ApiError(res.status, data.error ?? "server", data); }
  return { id: data.media.id as string };
}
