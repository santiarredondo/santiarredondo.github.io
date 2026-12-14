// Create a new draft with valid front matter.
//
//   npm run new -- post "Title of the article"
//   npm run new -- tutorial "Title" --series copilot-studio-zero-to-production
//   npm run new -- update "Title" --product "Copilot Studio"
//   npm run new -- news "Title" --source https://example.com/announcement
//
// Optional for every type: --pillar copilot-studio --topics agents,alm
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";
import { PILLAR_IDS, TOPICS, type PillarId, type TopicId } from "../src/lib/taxonomy.ts";

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    pillar: { type: "string" },
    topics: { type: "string" },
    series: { type: "string" },
    product: { type: "string" },
    source: { type: "string" },
  },
});

const [kind, ...titleWords] = positionals;
const title = titleWords.join(" ").trim();
const KINDS = { post: "posts", tutorial: "tutorials", update: "updates", news: "news" } as const;

function fail(message: string): never {
  console.error(
    `\n${message}\n\nUsage: npm run new -- <post|tutorial|update|news> "Title" [options]`,
  );
  process.exit(1);
}

if (!kind || !(kind in KINDS)) fail(`Choose a type: ${Object.keys(KINDS).join(", ")}.`);
if (title.length < 5) fail("Give the post a title of at least 5 characters.");

const pillar = (values.pillar ?? (kind === "news" ? "news" : "copilot-studio")) as PillarId;
if (!PILLAR_IDS.includes(pillar))
  fail(`Unknown pillar "${pillar}". Use one of: ${PILLAR_IDS.join(", ")}.`);

const topics = (values.topics?.split(",").map((t) => t.trim()) ?? [
  Object.keys(TOPICS).find((t) => TOPICS[t as TopicId].pillar === pillar),
]) as TopicId[];
for (const t of topics) {
  if (!t || !(t in TOPICS)) fail(`Unknown topic "${t}". Add it to src/lib/taxonomy.ts first.`);
}

const slug = title
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");
const today = new Date().toISOString().slice(0, 10);
const collection = KINDS[kind as keyof typeof KINDS];

let file = join("src/content", collection, `${slug}.mdx`);
const extra: string[] = [];

if (kind === "tutorial") {
  const series = values.series ?? fail("Tutorials need --series <series-id>.");
  if (!existsSync(`src/content/series/${series}.yaml`)) {
    fail(`No series "${series}". Create src/content/series/${series}.yaml first.`);
  }
  const dir = join("src/content/tutorials", series);
  const order = existsSync(dir) ? readdirSync(dir).filter((f) => /\.mdx?$/.test(f)).length + 1 : 1;
  file = join(dir, `${String(order).padStart(2, "0")}-${slug}.mdx`);
  extra.push(
    `series: ${series}`,
    `order: ${order}`,
    "difficulty: beginner",
    "minutes: 20",
    "prerequisites: []",
    "licensing: []",
    "# lastVerified: YYYY-MM-DD (add once you've run every step)",
  );
}
if (kind === "update") {
  extra.push(
    `product: ${values.product ?? "TODO"}`,
    "status: ga # announced | preview | ga | retiring | retired",
    `sourceUrl: ${values.source ?? "https://learn.microsoft.com/"}`,
    "actionRequired: false",
  );
}
if (kind === "news") {
  extra.push(
    `sourceUrl: ${values.source ?? "https://learn.microsoft.com/"}`,
    "sourceName: TODO",
    'myTake: "" # required before you publish',
  );
}

if (existsSync(file)) fail(`${file} already exists.`);

const frontMatter = [
  "---",
  `title: ${JSON.stringify(title)}`,
  'description: "TODO: one or two sentences, 30 to 160 characters, saying what the reader gets."',
  `date: ${today}`,
  "author: santi",
  `pillar: ${pillar}`,
  `topics: [${topics.join(", ")}]`,
  "tags: []",
  ...extra,
  "draft: true",
  "---",
].join("\n");

mkdirSync(dirname(file), { recursive: true });
writeFileSync(file, `${frontMatter}\n\nStart writing here.\n`);
console.log(`Created ${file}\nRun npm run dev to preview it. Set draft: false when it's ready.`);
