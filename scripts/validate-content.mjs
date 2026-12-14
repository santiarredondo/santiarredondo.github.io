// Blocks unfinished posts from going live. Any post with draft: false must not contain a TODO
// or DRAFT marker anywhere: front matter, body or MDX comments. (Drafted news keeps the source's
// own summary in a comment under a TODO, so this also stops copied text being published.)
//   node scripts/validate-content.mjs
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";

const DIRS = ["posts", "tutorials", "updates", "news", "labs"].map((d) => join("src/content", d));
const MARKER = /\b(TODO|DRAFT)\b/;

const files = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.mdx?$/.test(name) ? [path] : [];
  });

const problems = [];
let published = 0;
for (const file of DIRS.flatMap(files)) {
  const source = readFileSync(file, "utf8");
  const match = source.match(/^---\n([\s\S]*?)\n---/);
  const data = match ? parseYaml(match[1]) : {};
  if (data?.draft === true) continue;
  published++;
  source.split("\n").forEach((line, i) => {
    if (MARKER.test(line)) problems.push(`${file}:${i + 1}: ${line.trim().slice(0, 100)}`);
  });
}

if (problems.length) {
  console.error(
    "These posts are set to publish (draft: false) but still have TODO or DRAFT markers:\n",
  );
  console.error(problems.map((p) => `  ${p}`).join("\n"));
  console.error("\nFinish them, or set draft: true to keep them unpublished.");
  process.exit(1);
}
console.log(`Checked ${published} published post(s): no TODO or DRAFT markers.`);
