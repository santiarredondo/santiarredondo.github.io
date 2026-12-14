// Prints one URL per page type found in the built site (dist/), so quality checks cover every
// template without a hand-kept list. Usage: node scripts/sample-urls.mjs [base-url] [--json]
//   node scripts/sample-urls.mjs http://localhost:4321          one URL per line
//   node scripts/sample-urls.mjs http://localhost:4321 --json   JSON array
import { readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const base = (process.argv[2] ?? "http://localhost:4321").replace(/\/$/, "");
const asJson = process.argv.includes("--json");

function htmlPages(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlPages(path);
    return name === "index.html" ? [path] : [];
  });
}

const paths = htmlPages("dist")
  .map((file) => "/" + relative("dist", file).split(sep).slice(0, -1).join("/"))
  .map((p) => (p === "/" ? p : `${p}/`));

// First page found that matches each pattern. Fixed pages are always included if built.
const patterns = [
  /^\/$/,
  /^\/articles\/$/,
  /^\/articles\/(?!\d+\/)[^/]+\/$/,
  /^\/tutorials\/$/,
  /^\/tutorials\/.+\/.+\/$/,
  /^\/updates\/$/,
  /^\/updates\/[^/]+\/$/,
  /^\/news\/$/,
  /^\/news\/[^/]+\/$/,
  /^\/retirements\/$/,
  /^\/verified\/$/,
  /^\/topics\/[^/]+\/$/,
  /^\/digest\/[^/]+\/$/,
  /^\/labs\/$/,
  /^\/labs\/[^/]+\/[^/]+\/$/,
  /^\/catalog\/$/,
  /^\/catalog\/[^/]+\/$/,
  /^\/search\/$/,
  /^\/about\/$/,
];

const urls = patterns
  .map((re) => paths.sort().find((p) => re.test(p)))
  .filter(Boolean)
  .map((p) => base + p);

console.log(asJson ? JSON.stringify(urls) : urls.join("\n"));
