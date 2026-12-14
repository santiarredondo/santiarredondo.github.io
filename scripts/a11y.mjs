// Accessibility check: runs axe (WCAG 2.2 A and AA rules) on one page of each type, in both
// the light and dark themes. Expects the built site to be served already.
//   node scripts/a11y.mjs http://localhost:4321
// Locally it uses your installed Chrome; in CI, `npx playwright install chromium` first.
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";

const base = process.argv[2] ?? "http://localhost:4321";
const urls = execFileSync("node", ["scripts/sample-urls.mjs", base], { encoding: "utf8" })
  .trim()
  .split("\n");

const browser = await chromium.launch(process.env.CI ? {} : { channel: "chrome" });
let failures = 0;

for (const colorScheme of ["light", "dark"]) {
  const context = await browser.newContext({ colorScheme, viewport: { width: 1280, height: 900 } });
  for (const url of urls) {
    const page = await context.newPage();
    await page.goto(url, { waitUntil: "load" });
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const path = new URL(url).pathname;
    if (violations.length === 0) {
      console.log(`ok   ${colorScheme.padEnd(5)} ${path}`);
    } else {
      failures += violations.length;
      console.log(`FAIL ${colorScheme.padEnd(5)} ${path}`);
      for (const v of violations) {
        console.log(`  - ${v.id}: ${v.help} (${v.helpUrl})`);
        for (const node of v.nodes.slice(0, 5)) {
          console.log(`      ${node.target.join(" ")}`);
          if (node.failureSummary)
            console.log(`      ${node.failureSummary.replace(/\n/g, "\n      ")}`);
        }
      }
    }
    await page.close();
  }
  await context.close();
}

await browser.close();
if (failures > 0) {
  console.error(`\n${failures} accessibility problem(s) found.`);
  process.exit(1);
}
console.log(`\nNo accessibility problems found on ${urls.length} pages in either theme.`);
