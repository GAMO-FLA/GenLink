import { defineConfig, searchForWorkspaceRoot } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import fs from "fs";

// In a git worktree, node_modules may be a symlink to the main checkout (see `make deps`).
// Allow the dev server to serve files from its real location (e.g. font files).
const nodeModulesRealPath = (() => {
  try {
    return fs.realpathSync(path.resolve(__dirname, "node_modules"));
  } catch {
    return null;
  }
})();

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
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
