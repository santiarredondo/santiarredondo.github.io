// Structured data (JSON-LD) so search engines understand what each page is.
import { SITE } from "@/config";
import { KIND_LABELS, entryUrl, kindUrl, type AnyEntry } from "./content";

const abs = (path: string) => new URL(path, import.meta.env.SITE).href;

export const ogImageFor = (entry: AnyEntry) => `/og/${entry.collection}/${entry.id}.png`;

export function entryJsonLd(entry: AnyEntry, authorName?: string) {
  const { data } = entry;
  const url = abs(entryUrl(entry));
  const type =
    entry.collection === "tutorials"
      ? "TechArticle"
      : entry.collection === "news"
        ? "NewsArticle"
        : "BlogPosting";

  const article: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": type,
    headline: data.title,
    description: data.description,
    datePublished: data.date.toISOString(),
    dateModified: (data.updated ?? data.date).toISOString(),
    url,
    mainEntityOfPage: url,
    image: abs(ogImageFor(entry)),
    keywords: data.tags.join(", ") || undefined,
    author: authorName ? { "@type": "Person", name: authorName } : undefined,
    publisher: { "@type": "Organization", name: SITE.title, url: abs("/") },
  };
  if (entry.collection === "tutorials") {
    article.proficiencyLevel = entry.data.difficulty === "advanced" ? "Expert" : "Beginner";
    article.timeRequired = `PT${entry.data.minutes}M`;
  }

  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: abs("/") },
      {
        "@type": "ListItem",
        position: 2,
        name: KIND_LABELS[entry.collection],
        item: abs(kindUrl(entry.collection)),
      },
      { "@type": "ListItem", position: 3, name: data.title, item: url },
    ],
  };

  return [article, breadcrumbs];
}

export const websiteJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE.title,
  description: SITE.description,
  url: abs("/"),
  potentialAction: {
    "@type": "SearchAction",
    target: `${abs("/search/")}?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
});
