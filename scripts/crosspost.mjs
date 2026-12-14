// Writes a short summary of a published post to share elsewhere, always linking back to the
// original here, so search engines treat this site as the source.
//
//   node scripts/crosspost.mjs posts/why-this-site-exists
//   node scripts/crosspost.mjs tutorials/copilot-studio-zero-to-production/01-set-up-an-environment
//
// Writes crosspost/<id>/ (git-ignored) with:
//   devto.md         paste into Dev.to's editor. canonical_url points here; published: false
//   linkedin.txt     a LinkedIn post
//   techcommunity.md a Tech Community blog or discussion post, with an "originally published" line
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";

const SITE = "https://santiarredondo.github.io";
const PATHS = {
  posts: "articles",
  tutorials: "tutorials",
  updates: "updates",
  news: "news",
  labs: "labs",
};

const target = process.argv[2]?.replace(/\.mdx?$/, "").replace(/^src\/content\//, "");
const [collection, ...rest] = target?.split("/") ?? [];
const id = rest.join("/");
if (!collection || !id || !(collection in PATHS)) {
  console.error(`Usage: npm run crosspost -- <${Object.keys(PATHS).join("|")}>/<id>`);
  process.exit(1);
}
const file = [".mdx", ".md"]
  .map((ext) => join("src/content", collection, id + ext))
  .find(existsSync);
if (!file) {
  console.error(`No such post: src/content/${collection}/${id}.mdx`);
  process.exit(1);
}

const source = readFileSync(file, "utf8");
const [, yaml, body] = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
const d = parseYaml(yaml);
if (d.draft) {
  console.error("This post is still a draft. Publish it first, so the link back works.");
  process.exit(1);
}

const url = `${SITE}/${PATHS[collection]}/${id}/`;
const headings = [...body.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
const tags = [...(d.topics ?? []), ...(d.tags ?? [])]
  .map((t) => t.replace(/[^a-z0-9]/gi, "").toLowerCase())
  .filter((t, i, all) => t && all.indexOf(t) === i);
const covers = headings.length
  ? `\n\nIt covers:\n\n${headings.map((h) => `- ${h}`).join("\n")}`
  : "";

const out = join("crosspost", collection, id);
mkdirSync(out, { recursive: true });

writeFileSync(
  join(out, "devto.md"),
  `---
title: ${JSON.stringify(d.title)}
published: false
description: ${JSON.stringify(d.description)}
tags: ${tags.slice(0, 4).join(", ")}
canonical_url: ${url}
---

${d.description}${covers}

**[Read the full post on my site](${url})**
`,
);

writeFileSync(
  join(out, "linkedin.txt"),
  `${d.title}

${d.description}

TODO: one or two sentences of your own: why this matters to the people who'll read it here.

${url}

${tags
  .slice(0, 5)
  .map((t) => `#${t}`)
  .join(" ")}
`,
);

writeFileSync(
  join(out, "techcommunity.md"),
  `# ${d.title}

*Originally published at [${SITE.replace("https://", "")}](${url}).*

${d.description}${covers}

[Read the full post](${url}).
`,
);

console.log(`Wrote ${out}/devto.md, linkedin.txt and techcommunity.md, all linking to ${url}`);
console.log(
  "Dev.to: paste devto.md into the editor; canonical_url tells search engines the original is here.",
);
