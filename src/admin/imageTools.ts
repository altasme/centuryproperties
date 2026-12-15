import { UPLOAD_WIDTHS } from "../content/mediaUrl";

export interface Prepared { width: number; height: number; files: { w: number; blob: Blob }[]; previewUrl: string }

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/** Turns a chosen photo into the sizes the website uses, right in the browser. Nothing leaves the computer until saving. */
export async function prepareImage(file: File): Promise<Prepared> {
  if (!TYPES.includes(file.type)) throw new Error("type");
  if (file.size > 15 * 1024 * 1024) throw new Error("size");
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
  if (m === "size") return "That photo is over 15 MB. Please choose a smaller one.";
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
