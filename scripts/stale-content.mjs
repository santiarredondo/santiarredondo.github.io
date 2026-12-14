// Lists published tutorials, labs and catalog items that need checking again: never verified, or
// last verified (or tested) more than 90 days ago. Products change fast; steps go stale.
//
//   node scripts/stale-content.mjs            readable list
//   node scripts/stale-content.mjs --markdown  Markdown, for the monthly maintenance issue
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { DAY, entryId, files, frontMatter, toDate } from "./lib/front-matter.mjs";

const STALE_AFTER_DAYS = 90; // keep in step with STALE_AFTER_DAYS in src/lib/taxonomy.ts
const markdown = process.argv.includes("--markdown");
const now = Date.now();
const SITE = "https://santiarredondo.github.io";

const rows = [];
const check = (kind, title, url, source, date) => {
  const days = date ? Math.floor((now - date.valueOf()) / DAY) : null;
  if (days === null || days > STALE_AFTER_DAYS) rows.push({ kind, title, url, source, days });
};

for (const file of files("src/content/tutorials")) {
  const d = frontMatter(file);
  if (d.draft) continue;
  check(
    "Tutorial",
    d.title,
    `/tutorials/${entryId("tutorials", file)}/`,
    file,
    toDate(d.lastVerified),
  );
}
for (const file of files("src/content/labs")) {
  const d = frontMatter(file);
  if (d.draft) continue;
  check("Lab", d.title, `/labs/${entryId("labs", file)}/`, file, toDate(d.lastVerified));
}
if (existsSync("catalog"))
  for (const id of readdirSync("catalog", { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)) {
    const path = join("catalog", id, "metadata.json");
    if (!existsSync(path)) continue;
    const d = JSON.parse(readFileSync(path, "utf8"));
    if (d.draft) continue;
    check("Catalog", d.title, `/catalog/${id}/`, path, toDate(d.tested));
  }

rows.sort((a, b) => (b.days ?? Infinity) - (a.days ?? Infinity));
const age = (r) => (r.days === null ? "never verified" : `verified ${r.days} days ago`);

if (markdown) {
  if (!rows.length)
    console.log(
      "Nothing needs re-verifying: everything published was checked in the last 90 days.",
    );
  else {
    console.log(
      `Verify these in a test tenant, then update \`lastVerified\` (or \`tested\` for catalog items):\n`,
    );
    for (const r of rows)
      console.log(`- [ ] ${r.kind}: [${r.title}](${SITE}${r.url}), ${age(r)} (\`${r.source}\`)`);
  }
} else {
  if (!rows.length) console.log("Nothing needs re-verifying.");
  for (const r of rows)
    console.log(`${r.kind.padEnd(9)} ${age(r).padEnd(22)} ${r.title}\n          ${r.source}`);
}
