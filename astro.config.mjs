// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import expressiveCode from "astro-expressive-code";
import tailwindcss from "@tailwindcss/vite";

// User site: served from the domain root, so no `base` is needed.
export default defineConfig({
  site: "https://santiarredondo.github.io",
  trailingSlash: "ignore",
  integrations: [
    // Must come before mdx so code blocks in .mdx are handled too.
    expressiveCode({
      themes: ["github-light", "github-dark"],
      themeCssSelector: (theme) =>
        theme.type === "dark" ? "[data-theme='dark']" : "[data-theme='light']",
      useDarkModeMediaQuery: false,
      styleOverrides: {
        codeFontFamily: "'JetBrains Mono Variable', ui-monospace, monospace",
        borderRadius: "4px",
        frames: {
          editorActiveTabIndicatorTopColor: "var(--change)",
          terminalTitlebarDotsOpacity: "0.35",
        },
      },
    }),
    mdx(),
    sitemap(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
