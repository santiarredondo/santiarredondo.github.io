// Updates about features being retired, for the retirement radar and its calendar feed.
import { getEntries } from "./content";
import type { CollectionEntry } from "astro:content";

export type Retirement = CollectionEntry<"updates">;

export async function getRetirements() {
  const all = (await getEntries("updates")).filter(
    (u) => u.data.status === "retiring" || u.data.status === "retired",
  ) as Retirement[];
  const dated = all
    .filter((u) => u.data.releaseDate)
    .sort((a, b) => a.data.releaseDate!.valueOf() - b.data.releaseDate!.valueOf());
  const undated = all.filter((u) => !u.data.releaseDate);
  return { all, dated, undated };
}
