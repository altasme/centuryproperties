// Copies the prerendered 404 route to dist/404.html so Cloudflare Pages serves it for unknown paths.
import { copyFileSync, existsSync } from "node:fs";
const from = ["dist/404/index.html", "dist/404.html"].find((p) => existsSync(p));
if (from && from !== "dist/404.html") copyFileSync(from, "dist/404.html");
console.log(from ? "404.html ready" : "warning: no prerendered 404 route found");
