import { defineConfig, searchForWorkspaceRoot } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import fs from "fs";
import type { Plugin } from "vite";
import { SHARE_PREVIEWS, shareTags } from "./src/lib/sharePreview";

// In a git worktree, node_modules may be a symlink to the main checkout (see `make deps`).
// Allow the dev server to serve files from its real location (e.g. font files).
const nodeModulesRealPath = (() => {
  try {
    return fs.realpathSync(path.resolve(__dirname, "node_modules"));
  } catch {
    return null;
  }
})();

// Link previews: crawlers don't run JavaScript, so write each public page's preview tags into static HTML.
// index.html gets the home preview; every other page gets its own copy (dist/organizers.html, ...), which Firebase
// Hosting serves for that path (cleanUrls in firebase.json). VITE_SITE_URL points images and URLs at a preview channel.
const SHARE_BLOCK = /<!-- share:start -->[\s\S]*?<!-- share:end -->/;
function sharePreviews(): Plugin {
  const siteUrl = process.env.VITE_SITE_URL || "https://genlink.africa";
  const home = SHARE_PREVIEWS.find((p) => p.path === "/")!;
  let outDir = "dist";
  return {
    name: "share-previews",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    transformIndexHtml(html) {
      return html.replace(SHARE_BLOCK, shareTags(home, siteUrl));
    },
    closeBundle() {
      const indexFile = path.join(outDir, "index.html");
      if (!fs.existsSync(indexFile)) return;
      const html = fs.readFileSync(indexFile, "utf8");
      const homeTags = shareTags(home, siteUrl);
      if (!html.includes(homeTags)) throw new Error("share-previews: home preview tags not found in dist/index.html");
      for (const preview of SHARE_PREVIEWS) {
        if (preview.path === "/") continue;
        const file = path.join(outDir, `${preview.path.slice(1)}.html`);
        fs.writeFileSync(file, html.replace(homeTags, shareTags(preview, siteUrl)));
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), sharePreviews()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    fs: {
      allow: [searchForWorkspaceRoot(process.cwd()), ...(nodeModulesRealPath ? [nodeModulesRealPath] : [])],
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  }
});
