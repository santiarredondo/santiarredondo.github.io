// Narrower feeds: one per content type (/feeds/tutorials.xml) and one per product
// (/feeds/intune.xml).
import type { APIRoute, GetStaticPaths } from "astro";
import { PILLARS } from "@/config";
import { getAllEntries, type Kind } from "@/lib/content";
import { buildFeed } from "@/lib/feed";

const KIND_FEEDS: { feed: string; kind: Kind; title: string; description: string }[] = [
  { feed: "articles", kind: "posts", title: "Articles", description: "Deep dives and opinions." },
  { feed: "tutorials", kind: "tutorials", title: "Tutorials", description: "Step-by-step guides." },
  {
    feed: "updates",
    kind: "updates",
    title: "Updates",
    description: "What changed, and whether you need to act.",
  },
  { feed: "news", kind: "news", title: "News", description: "Announcements with a short take." },
];

export const getStaticPaths = (() => [
  ...KIND_FEEDS.map(({ feed, kind, title, description }) => ({
    params: { feed },
    props: { title, description, match: { kind } },
  })),
  ...PILLARS.map((p) => ({
    params: { feed: p.id },
    props: { title: p.name, description: p.summary, match: { pillar: p.id } },
  })),
]) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props, site }) => {
  const { title, description, match } = props as {
    title: string;
    description: string;
    match: { kind?: Kind; pillar?: string };
  };
  const entries = (await getAllEntries()).filter((e) =>
    match.kind ? e.collection === match.kind : e.data.pillar === match.pillar,
  );
  return buildFeed(site, title, description, entries);
};
