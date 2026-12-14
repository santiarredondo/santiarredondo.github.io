// Everything readers can work through, grouped by product: tutorial series and lab courses.
// Used by the Learn sidebar on tutorial and lab pages.
import { getCollection } from "astro:content";
import { PILLARS } from "@/config";
import { entryUrl, getEntries } from "./content";
import { getCourses, labUrl, progressKey } from "./labs";
import type { PillarId } from "./taxonomy";

export interface LearnItem {
  key: string; // collection/id, to mark the current page
  title: string;
  href: string;
  order: number;
  progress?: string; // lab progress key, for the completed tick
}
export interface LearnGroup {
  id: string;
  kind: "Tutorial series" | "Lab";
  title: string;
  href: string;
  items: LearnItem[];
}
export interface LearnProduct {
  pillar: PillarId;
  name: string;
  groups: LearnGroup[];
}

export async function getLearnNav(): Promise<LearnProduct[]> {
  const tutorials = await getEntries("tutorials");
  const series = await getCollection("series");
  const courses = await getCourses();

  return PILLARS.map((p) => {
    const groups: LearnGroup[] = [
      ...courses
        .filter((c) => c.data.pillar === p.id)
        .map((c) => ({
          id: `labs/${c.id}`,
          kind: "Lab" as const,
          title: c.data.title,
          href: `/labs/${c.id}/`,
          items: c.modules.map((m) => ({
            key: `labs/${m.id}`,
            title: m.data.title,
            href: labUrl(m),
            order: m.data.order,
            progress: progressKey(m),
          })),
        })),
      ...series
        .filter((s) => s.data.pillar === p.id)
        .map((s) => ({
          id: `series/${s.id}`,
          kind: "Tutorial series" as const,
          title: s.data.title,
          href: `/tutorials/#${s.id}`,
          items: tutorials
            .filter((t) => t.data.series.id === s.id)
            .sort((a, b) => a.data.order - b.data.order)
            .map((t) => ({
              key: `tutorials/${t.id}`,
              title: t.data.title,
              href: entryUrl(t),
              order: t.data.order,
            })),
        }))
        .filter((g) => g.items.length > 0),
    ];
    return { pillar: p.id as PillarId, name: p.name, groups };
  }).filter((p) => p.groups.length > 0);
}
