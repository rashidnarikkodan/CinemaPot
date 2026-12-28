import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import fs from "fs";
import crypto from "crypto";

/**
 * Injects the exact hashed Vite build asset list and a deterministic build version
 * into dist/sw.js so precaching stays in sync across deployments with zero dependencies.
 */
function pwaPrecachePlugin(): Plugin {
  return {
    name: "cinemapot-pwa-precache",
    apply: "build",
    closeBundle() {
      const distDir = path.resolve(__dirname, "dist");
      const swPath = path.join(distDir, "sw.js");
      if (!fs.existsSync(swPath)) return;

      const urls = new Set<string>([
        "/",
        "/index.html",
        "/offline.html",
        "/manifest.webmanifest",
        "/favicon.svg",
      ]);

      const walk = (dir: string, prefix = "") => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const rel = `${prefix}/${entry.name}`;
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            // Skip large screenshots from precache
            if (rel === "/screenshots") continue;
            walk(full, rel);
          } else {
            if (rel === "/sw.js" || rel === "/icons/og-image.png") continue;
            if (
              rel.startsWith("/assets/") ||
              rel.startsWith("/icons/") ||
              rel === "/favicon.png"
            ) {
              urls.add(rel);
            }
          }
        }
      };

      walk(distDir);
      const sortedUrls = Array.from(urls).sort();

      const hash = crypto.createHash("sha256");
      for (const u of sortedUrls) {
        hash.update(u);
        const filePath = path.join(distDir, u === "/" ? "index.html" : u);
        if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
          hash.update(fs.readFileSync(filePath));
        }
      }
      const version = hash.digest("hex").slice(0, 12);

      const original = fs.readFileSync(swPath, "utf8");
      const markerRegex = /\/\* __BUILD_META_START__ \*\/[\s\S]*?\/\* __BUILD_META_END__ \*\//;
      const replacement = `/* __BUILD_META_START__ */
const BUILD_VERSION = ${JSON.stringify(version)};
const PRECACHE_URLS = ${JSON.stringify(sortedUrls, null, 2)};
/* __BUILD_META_END__ */`;

      fs.writeFileSync(swPath, original.replace(markerRegex, replacement), "utf8");
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), pwaPrecachePlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "react-router-dom"],
          "icons-vendor": ["lucide-react"],
        },
      },
    },
  },
});
