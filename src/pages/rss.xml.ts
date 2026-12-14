import type { APIRoute } from "astro";
import { SITE } from "@/config";
import { getAllEntries } from "@/lib/content";
import { buildFeed } from "@/lib/feed";

export const GET: APIRoute = async ({ site }) =>
  buildFeed(site, SITE.title, SITE.description, await getAllEntries());
