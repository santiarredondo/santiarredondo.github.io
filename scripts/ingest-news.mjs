// Reads the feeds in scripts/news-sources.yml and writes a draft news post for each new item.
// Items already seen are remembered in data/news-seen.json, so nothing is drafted twice.
//
//   node scripts/ingest-news.mjs            write drafts for new items from the last 14 days
//   node scripts/ingest-news.mjs --seed     mark everything in the feeds as seen, write nothing
//                                           (run once first, so the first run isn't a flood)
//   node scripts/ingest-news.mjs --dry-run  show what would be drafted, change nothing
//
// Drafts never publish themselves: they have draft: true, an empty myTake, and TODO markers
// that CI rejects on anything that isn't a draft.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { XMLParser } from "fast-xml-parser";
import { parse as parseYaml } from "yaml";

const SEEN_FILE = "data/news-seen.json";
const OUT_DIR = "src/content/news";
const LOOKBACK_DAYS = 14;
const KEEP_SEEN = 1000;

const seedOnly = process.argv.includes("--seed");
const dryRun = process.argv.includes("--dry-run");

const sources = parseYaml(readFileSync("scripts/news-sources.yml", "utf8"));
const seen = existsSync(SEEN_FILE) ? JSON.parse(readFileSync(SEEN_FILE, "utf8")) : {};
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@",
  textNodeName: "#text",
});

const text = (v) => (v == null ? "" : typeof v === "object" ? (v["#text"] ?? "") : String(v));
const decode = (s) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#8217;|&rsquo;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&");
const stripHtml = (s) =>
  decode(decode(s))
    .replace(/<[^>]+>/g, " ")
    .replace(/The post .* appeared first on .*$/s, "")
    .replace(/\s+/g, " ")
    .trim();
const slugify = (s) => {
  const slug = s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  // Long titles are cut at the last whole word that fits in 60 characters.
  return slug.length <= 60 ? slug : slug.slice(0, 61).replace(/-[^-]*$/, "");
};
const clip = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…");

// Normalise RSS <item> and Atom <entry> into { id, title, link, date, summary }.
function itemsFrom(xml) {
  const doc = parser.parse(xml);
  const rss = doc.rss?.channel?.item;
  const atom = doc.feed?.entry;
  const raw = [rss ?? atom ?? []].flat();
  return raw.map((it) => {
    const link =
      typeof it.link === "string"
        ? it.link
        : ([it.link].flat().find((l) => !l?.["@rel"] || l["@rel"] === "alternate")?.["@href"] ??
          "");
    const title = stripHtml(text(it.title));
    return {
      id: text(it.guid) || text(it.id) || link || title,
      title,
      link: link.trim(),
      date: new Date(
        text(it.pubDate) || text(it.published) || text(it.updated) || text(it["a10:updated"]),
      ),
      summary: stripHtml(text(it.description) || text(it.summary) || text(it["content:encoded"])),
    };
  });
}

function draftFor(source, item) {
  const day = item.date.toISOString().slice(0, 10);
  const sourceText = clip(item.summary, 700).replace(/\*\//g, "* /");
  return `---
title: ${JSON.stringify(clip(item.title, 110))}
description: "TODO: one or two sentences in your own words on what this is and who it affects."
date: ${day}
author: santi
pillar: ${source.pillar}
topics: [${source.topics.join(", ")}]
tags: []
sourceUrl: ${item.link}
sourceName: ${JSON.stringify(source.name)}
myTake: ""
draft: true
---

{/* Drafted automatically from ${source.name}.
Before you publish: rewrite the description, add myTake, write a short summary below in your
own words, delete this comment, and set draft: false.

What the source says (for reference only, don't copy it):
${sourceText}
*/}

TODO: two or three sentences on what changed and who it affects.
`;
}

let drafted = 0;
const written = new Set();
for (const source of sources) {
  const known = new Set(seen[source.id] ?? []);
  let items;
  try {
    const res = await fetch(source.url, {
      headers: {
        "User-Agent": "news-ingest (+https://github.com/santiarredondo/santiarredondo.github.io)",
      },
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    items = itemsFrom(await res.text());
  } catch (err) {
    console.warn(`! ${source.id}: couldn't read the feed (${err.message}). Skipping.`);
    continue;
  }

  // Whole words only, so "Entra" doesn't match "Australia Central".
  const include = (source.include ?? []).map(
    (w) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i"),
  );
  const cutoff = Date.now() - LOOKBACK_DAYS * 86_400_000;
  const fresh = items.filter((it) => it.id && !known.has(it.id));
  const wanted = fresh
    .filter(
      (it) =>
        it.title && it.link && !Number.isNaN(it.date.valueOf()) && it.date.valueOf() >= cutoff,
    )
    .filter((it) => !include.length || include.some((re) => re.test(it.title)))
    .sort((a, b) => b.date - a.date)
    .slice(0, source.maxPerRun ?? 3);

  if (!seedOnly) {
    for (const item of wanted) {
      // Two items can share a title (the roadmap has several "AI in SharePoint"), so number them.
      const stem = `${OUT_DIR}/${item.date.toISOString().slice(0, 10)}-${slugify(item.title)}`;
      let file = `${stem}.mdx`;
      for (let n = 2; existsSync(file) || written.has(file); n++) file = `${stem}-${n}.mdx`;
      written.add(file);
      console.log(`+ ${source.id}: ${item.title}`);
      if (!dryRun) {
        mkdirSync(OUT_DIR, { recursive: true });
        writeFileSync(file, draftFor(source, item));
      }
      drafted++;
    }
  }

  // Remember everything currently in the feed, not just what was drafted, so items filtered
  // out today don't come back tomorrow.
  const ids = [...items.map((it) => it.id).filter(Boolean), ...(seen[source.id] ?? [])];
  seen[source.id] = [...new Set(ids)].slice(0, KEEP_SEEN);
  console.log(
    `  ${source.id}: ${items.length} in feed, ${fresh.length} new, ${seedOnly ? 0 : wanted.length} drafted`,
  );
}

if (!dryRun) {
  mkdirSync("data", { recursive: true });
  writeFileSync(SEEN_FILE, JSON.stringify(seen, null, 2) + "\n");
}
console.log(
  seedOnly
    ? "\nSeeded: current feed items marked as seen."
    : `\n${drafted} draft(s) ${dryRun ? "would be " : ""}written.`,
);
