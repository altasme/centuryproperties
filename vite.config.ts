import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  ssgOptions: {
    // Admin is never prerendered (spec §3).
    includedRoutes: (paths: string[]) => paths.filter((p) => !p.startsWith("/admin")),
    formatting: "none",
    dirStyle: "nested",
  },
} as any);
