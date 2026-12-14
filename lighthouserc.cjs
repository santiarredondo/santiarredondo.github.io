// Lighthouse CI: one page of each type, scored against the budgets in the roadmap.
// Run after a build: npx @lhci/cli autorun
const { execFileSync } = require("node:child_process");

const base = "http://localhost:4322";
const urls = execFileSync("node", ["scripts/sample-urls.mjs", base], { encoding: "utf8" })
  .trim()
  .split("\n");

module.exports = {
  ci: {
    collect: {
      startServerCommand: "npx astro preview --port 4322",
      startServerReadyPattern: "localhost:4322",
      url: urls,
      numberOfRuns: 1,
      settings: { preset: "desktop" },
    },
    assert: {
      assertions: {
        "categories:performance": ["warn", { minScore: 0.9 }],
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "categories:best-practices": ["error", { minScore: 0.95 }],
        "categories:seo": ["error", { minScore: 0.95 }],
      },
    },
    // Reports are saved as files and uploaded as a workflow artifact, not to a public server.
    upload: { target: "filesystem", outputDir: ".lighthouseci/reports" },
  },
};
