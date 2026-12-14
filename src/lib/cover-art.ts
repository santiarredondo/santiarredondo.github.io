// What a generated cover draws. Each kind turns the item's own data into a small diagram, so the
// cover says something the title doesn't: the topics an article connects, how many parts a series
// has, or where a lab course sits among the levels.
export type CoverArt =
  | { kind: "topics"; topics: string[] } // topic labels, already readable
  | { kind: "steps"; count: number }
  | { kind: "levels"; level: number; modules: number };

// Small, stable random numbers from a string, so a cover looks the same on every build.
export function seeded(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

// Labels for an article's "topics" cover: its topics first, then its tags written as words
// ("github-pages" becomes "github pages"), at most three.
export const coverLabels = (topics: string[], tags: string[]) =>
  [...topics, ...tags.map((t) => t.replace(/-/g, " "))].slice(0, 3);
