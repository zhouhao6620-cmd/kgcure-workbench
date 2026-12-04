import { cp, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { build } from "vite";
import react from "@vitejs/plugin-react";

const repository = process.argv[2];
if (!repository || !/^[a-zA-Z0-9_-][a-zA-Z0-9._-]*$/.test(repository)) {
  throw new Error("Usage: node scripts/build-channel-center-preview.mjs <repository-name> [output-directory]");
}

const outDir = process.argv[3] ?? "dist/channel-center-preview";
await build({
  configFile: false,
  base: `/${repository}/channel-center-preview/`,
  plugins: [react(), {
    name: "channel-center-preview-entry",
    transformIndexHtml: {
      order: "pre",
      handler: html => html.replace("/src/main.jsx", "/src/channel-center-preview.jsx"),
    },
  }],
  build: { outDir, emptyOutDir: true, copyPublicDir: false },
});
await mkdir(join(outDir, "design-preview"), { recursive: true });
await Promise.all([
  cp("public/channel-center", join(outDir, "channel-center"), {
    recursive: true,
    filter: path => !path.endsWith("/SourceHanSansCN-VF.woff2"),
  }),
  cp("public/design-preview/kgcure-logo.png", join(outDir, "design-preview/kgcure-logo.png")),
]);
