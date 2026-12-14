// Takes full-page screenshots of the given URLs in the light theme, for pull request previews.
//   node scripts/screenshots.mjs '["http://localhost:4321/articles/x/"]' screenshots/
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const urls = JSON.parse(process.argv[2] ?? "[]");
const out = process.argv[3] ?? "screenshots";
mkdirSync(out, { recursive: true });

const browser = await chromium.launch(process.env.CI ? {} : { channel: "chrome" });
const page = await browser.newPage({
  viewport: { width: 1280, height: 900 },
  colorScheme: "light",
});
for (const url of urls) {
  const response = await page.goto(url, { waitUntil: "networkidle" });
  const name = new URL(url).pathname.replace(/^\/|\/$/g, "").replace(/\//g, "__") || "home";
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  console.log(`${response?.status()} ${url}`);
}
await browser.close();
