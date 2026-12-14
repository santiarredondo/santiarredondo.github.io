// Maps changed content files to the URLs where they render, for pull request previews.
//   git diff --name-only origin/main...HEAD | node scripts/changed-urls.mjs http://localhost:4321
import { readFileSync } from "node:fs";

const base = (process.argv[2] ?? "http://localhost:4321").replace(/\/$/, "");
const SECTIONS = { posts: "articles", tutorials: "tutorials", updates: "updates", news: "news" };

const files = readFileSync(0, "utf8").split("\n").filter(Boolean);
const urls = new Set();
for (const file of files) {
  const m = file.match(/^src\/content\/(posts|tutorials|updates|news)\/(.+)\.mdx?$/);
  if (m) urls.add(`${base}/${SECTIONS[m[1]]}/${m[2]}/`);
}
console.log(JSON.stringify([...urls].slice(0, 10)));
