// @ts-check
// Expressive Code options, for code blocks in posts and for the <Code> component.
// They live here rather than in astro.config.mjs because <Code> needs to load them separately.
import { defineEcConfig } from "astro-expressive-code";

export default defineEcConfig({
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
});
