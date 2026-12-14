import rss from "@astrojs/rss";
import { SITE } from "@/config";
import { KIND_LABELS, entryUrl, type AnyEntry } from "./content";

export function buildFeed(
  site: URL | undefined,
  title: string,
  description: string,
  entries: AnyEntry[],
) {
  return rss({
    title: title === SITE.title ? SITE.title : `${title} | ${SITE.title}`,
    description,
    site: site ?? import.meta.env.SITE,
    trailingSlash: true,
    items: entries.slice(0, 50).map((entry) => ({
      title: entry.data.title,
      description: entry.data.description,
      pubDate: entry.data.date,
      link: entryUrl(entry),
      categories: [KIND_LABELS[entry.collection], ...entry.data.topics, ...entry.data.tags],
    })),
    customData: `<language>en</language>`,
  });
}
