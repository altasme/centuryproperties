// Builds the admin screens as their own bundle (admin/index.html -> dist/admin/index.html, assets in dist/admin-assets).
// Kept apart from the public build so no admin code can ever ship to visitors.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: "/",
  publicDir: false,
  build: {
    outDir: "dist",
    emptyOutDir: false,
    assetsDir: "admin-assets",
    rollupOptions: { input: "admin/index.html" },
  },
});
