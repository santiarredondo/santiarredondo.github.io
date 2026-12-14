// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import expressiveCode from "astro-expressive-code";
import tailwindcss from "@tailwindcss/vite";

// User site: served from the domain root, so no `base` is needed.
export default defineConfig({
  site: "https://santiarredondo.github.io",
  trailingSlash: "ignore",
  integrations: [
    // Must come before mdx so code blocks in .mdx are handled too. Options are in ec.config.mjs.
    expressiveCode(),
    mdx(),
    // React only for interactive islands, such as the catalog filters.
    react(),
    sitemap(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
