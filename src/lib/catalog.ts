import { getCollection, type CollectionEntry } from "astro:content";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export type CatalogItem = CollectionEntry<"catalog">;

export async function getCatalog(): Promise<CatalogItem[]> {
  const showDrafts = import.meta.env.DEV || import.meta.env.SHOW_DRAFTS === "true";
  return (await getCollection("catalog"))
    .filter((i) => showDrafts || !i.data.draft)
    .sort((a, b) => b.data.updated.valueOf() - a.data.updated.valueOf());
}

export const itemUrl = (item: CatalogItem) => `/catalog/${item.id}/`;
export const fileUrl = (item: CatalogItem, path: string) => `/catalog/${item.id}/files/${path}`;
export const readItemFile = (item: CatalogItem, path: string) =>
  readFileSync(join("catalog", item.id, path), "utf8");

// Language names Expressive Code understands, for showing file contents.
export const languageFor = (path: string) =>
  ({
    ps1: "powershell",
    psm1: "powershell",
    kql: "kusto",
    json: "json",
    yaml: "yaml",
    yml: "yaml",
    md: "md",
    bicep: "bicep",
    csv: "csv",
    txt: "txt",
  })[path.split(".").pop()!.toLowerCase()] ?? "txt";
