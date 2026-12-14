import { getCollection, type CollectionEntry } from "astro:content";

export type Lab = CollectionEntry<"labs">;
export type Course = CollectionEntry<"courses"> & { modules: Lab[]; minutes: number };

// Courses that have at least one visible module, ordered by level, with modules in order.
export async function getCourses(): Promise<Course[]> {
  // Same rule as the other collections: drafts only in dev or with SHOW_DRAFTS=true.
  const showDrafts = import.meta.env.DEV || import.meta.env.SHOW_DRAFTS === "true";
  const labs = (await getCollection("labs")).filter((l) => showDrafts || !l.data.draft);
  return (await getCollection("courses"))
    .map((course) => {
      const modules = labs
        .filter((l) => l.data.course.id === course.id)
        .sort((a, b) => a.data.order - b.data.order);
      return { ...course, modules, minutes: modules.reduce((n, m) => n + m.data.minutes, 0) };
    })
    .filter((c) => c.modules.length > 0)
    .sort((a, b) => a.data.level - b.data.level || a.data.title.localeCompare(b.data.title));
}

// Lab ids look like "<course>/<module>"; the URL uses the module part under the course.
export const moduleSlug = (lab: Lab) => lab.id.split("/").slice(1).join("/") || lab.id;
export const labUrl = (lab: Lab) => `/labs/${lab.data.course.id}/${moduleSlug(lab)}/`;
export const progressKey = (lab: Lab) => `${lab.data.course.id}/${moduleSlug(lab)}`;
