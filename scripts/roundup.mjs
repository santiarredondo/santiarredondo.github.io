// Drafts the monthly roundup post: every published article, tutorial, lab, update and news item
// from one month, as links grouped by type. You add the intro and what mattered most.
//
//   node scripts/roundup.mjs            last month
//   node scripts/roundup.mjs 2026-11    a given month
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { entryId, files, frontMatter } from "./lib/front-matter.mjs";

const arg = process.argv[2];
const now = new Date();
const [year, month] = arg
  ? arg.split("-").map(Number)
  : now.getUTCMonth() === 0
    ? [now.getUTCFullYear() - 1, 12]
    : [now.getUTCFullYear(), now.getUTCMonth()];
if (!year || !month || month < 1 || month > 12) {
  console.error("Give the month as YYYY-MM, for example 2026-11.");
  process.exit(1);
}
const ym = `${year}-${String(month).padStart(2, "0")}`;
const monthName = new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const SECTIONS = [
  ["updates", "Product updates", "updates"],
  ["news", "News", "news"],
  ["posts", "Articles", "articles"],
  ["tutorials", "Tutorials", "tutorials"],
  ["labs", "Labs", "labs"],
];

let count = 0;
const body = SECTIONS.map(([collection, heading, path]) => {
  const items = files(`src/content/${collection}`)
    .map((file) => ({ file, d: frontMatter(file) }))
    .filter(({ d }) => !d.draft && d.date && new Date(d.date).toISOString().startsWith(ym))
    .filter(({ d }) => !(collection === "posts" && /roundup/i.test(d.title ?? "")))
    .sort((a, b) => new Date(a.d.date) - new Date(b.d.date));
  count += items.length;
  if (!items.length) return "";
  const lines = items.map(
    ({ file, d }) => `- [${d.title}](/${path}/${entryId(collection, file)}/): ${d.description}`,
  );
  return `## ${heading}\n\n${lines.join("\n")}\n`;
})
  .filter(Boolean)
  .join("\n");

const file = `src/content/posts/${ym}-monthly-roundup.mdx`;
if (existsSync(file)) {
  console.error(`${file} already exists. Delete it first to draft it again.`);
  process.exit(1);
}
mkdirSync("src/content/posts", { recursive: true });
writeFileSync(
  file,
  `---
title: "${monthName} roundup: what changed and what I published"
description: "TODO: one sentence on the month's most important change for people running Microsoft 365, Copilot Studio, Azure or Intune."
date: ${now.toISOString().slice(0, 10)}
author: santi
pillar: news
topics: [site-notes]
tags: [roundup]
draft: true
---

{/* DRAFT: drafted by npm run roundup. Write the intro and "What mattered most", trim the lists, then set draft: false. */}

TODO: two or three sentences: what the month was about.

## What mattered most

TODO: the one to three changes readers should act on, and why.

${body || "TODO: nothing was published this month. Say what you worked on instead, or skip this roundup.\n"}`,
);
console.log(`Drafted ${file} with ${count} item(s) from ${monthName}.`);
