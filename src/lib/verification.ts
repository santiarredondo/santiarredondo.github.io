// Everything with steps a reader follows, and when I last ran those steps myself: tutorials,
// lab modules and catalog items. Used by the verification board.
import { PILLAR_NAMES, type PillarId } from "./taxonomy";
import { entryUrl, getEntries } from "./content";
import { getCourses, labUrl } from "./labs";
import { getCatalog, itemUrl } from "./catalog";

export interface Verifiable {
  kind: "Tutorial" | "Lab" | "Catalog";
  title: string;
  href: string;
  pillar: PillarId;
  product: string;
  verified?: Date;
  draft: boolean;
}

export async function getVerifiable(): Promise<Verifiable[]> {
  const tutorials = (await getEntries("tutorials")).map((t) => ({
    kind: "Tutorial" as const,
    title: t.data.title,
    href: entryUrl(t),
    pillar: t.data.pillar,
    product: PILLAR_NAMES[t.data.pillar],
    verified: t.data.lastVerified,
    draft: t.data.draft,
  }));
  const labs = (await getCourses()).flatMap((c) =>
    c.modules.map((m) => ({
      kind: "Lab" as const,
      title: m.data.title,
      href: labUrl(m),
      pillar: c.data.pillar,
      product: PILLAR_NAMES[c.data.pillar],
      verified: m.data.lastVerified,
      draft: m.data.draft,
    })),
  );
  const catalog = (await getCatalog()).map((i) => ({
    kind: "Catalog" as const,
    title: i.data.title,
    href: itemUrl(i),
    pillar: i.data.products[0]!,
    product: i.data.products.map((p) => PILLAR_NAMES[p]).join(", "),
    verified: i.data.tested,
    draft: i.data.draft,
  }));
  // Never verified first, then oldest check first: the top of the list is what needs me next.
  return [...tutorials, ...labs, ...catalog].sort(
    (a, b) =>
      (a.verified?.valueOf() ?? -Infinity) - (b.verified?.valueOf() ?? -Infinity) ||
      a.title.localeCompare(b.title),
  );
}
