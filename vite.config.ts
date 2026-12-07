import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages project site: https://mefjus22.github.io/portfolio-page/
export default defineConfig({
  plugins: [react()],
  base: "/portfolio-page/",
  build: {
    outDir: "dist",
    sourcemap: true,
    assetsInlineLimit: 0,
  },
  server: {
    port: 5173,
    open: false,
  },
  preview: {
    port: 4173,
  },
});
