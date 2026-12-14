import { getCollection, type CollectionEntry } from "astro:content";
import readingTime from "reading-time";

export type Kind = "posts" | "tutorials" | "updates" | "news";
export type AnyEntry =
  | CollectionEntry<"posts">
  | CollectionEntry<"tutorials">
  | CollectionEntry<"updates">
  | CollectionEntry<"news">;

export const KIND_LABELS: Record<Kind, string> = {
  posts: "Article",
  tutorials: "Tutorial",
  updates: "Update",
  news: "News",
};

// URL segment for each collection. Posts live under /articles/.
const KIND_PATHS: Record<Kind, string> = {
  posts: "articles",
  tutorials: "tutorials",
  updates: "updates",
  news: "news",
};

// Drafts show while you run `npm run dev` and in pull request preview builds
// (SHOW_DRAFTS=true). The deploy workflow never sets it, so drafts never go live.
const showDrafts = import.meta.env.DEV || import.meta.env.SHOW_DRAFTS === "true";

export const isVisible = (entry: AnyEntry) => showDrafts || !entry.data.draft;

const byDateDesc = (a: AnyEntry, b: AnyEntry) => b.data.date.valueOf() - a.data.date.valueOf();

export async function getEntries<K extends Kind>(kind: K): Promise<CollectionEntry<K>[]> {
  const entries = (await getCollection(kind)) as CollectionEntry<K>[];
  return entries
    .filter((e) => isVisible(e as AnyEntry))
    .sort((a, b) => byDateDesc(a as AnyEntry, b as AnyEntry));
}

export async function getAllEntries(): Promise<AnyEntry[]> {
  const lists = await Promise.all([
    getEntries("posts"),
    getEntries("tutorials"),
    getEntries("updates"),
    getEntries("news"),
  ]);
  return (lists.flat() as AnyEntry[]).sort(byDateDesc);
}

export const entryUrl = (entry: AnyEntry) => `/${KIND_PATHS[entry.collection]}/${entry.id}/`;
export const kindUrl = (kind: Kind) => `/${KIND_PATHS[kind]}/`;

export const minutesToRead = (entry: AnyEntry) =>
  Math.max(1, Math.round(readingTime(entry.body ?? "").minutes));

// New writing shows a green gutter; updates and news are changes, so amber.
export const gutterState = (entry: AnyEntry) =>
  entry.collection === "updates" || entry.collection === "news" ? "changed" : "added";

export const formatDate = (date: Date, style: "long" | "short" = "long") =>
  date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: style === "long" ? "long" : "short",
    year: "numeric",
    timeZone: "UTC",
  });

export const slugifyTag = (tag: string) => tag.toLowerCase().replace(/[^a-z0-9]+/g, "-");

// Related entries: shared topics count three times as much as shared tags.
export function related(entry: AnyEntry, pool: AnyEntry[], limit = 3): AnyEntry[] {
  const topics = new Set<string>(entry.data.topics);
  const tags = new Set(entry.data.tags);
  return pool
    .filter((other) => !(other.collection === entry.collection && other.id === entry.id))
    .map((other) => {
      const score =
        other.data.topics.filter((t) => topics.has(t)).length * 3 +
        other.data.tags.filter((t) => tags.has(t)).length;
      return { other, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || byDateDesc(a.other, b.other))
    .slice(0, limit)
    .map(({ other }) => other);
}
