// Social card images: /og/<collection>/<id>.png for each entry, and /og/site.png as the default.
import type { APIRoute, GetStaticPaths } from "astro";
import { SITE } from "@/config";
import { PILLAR_NAMES } from "@/lib/taxonomy";
import { KIND_LABELS, getAllEntries, gutterState } from "@/lib/content";
import { renderCard, type CardInput } from "@/lib/og";

export const getStaticPaths = (async () => {
  const entries = await getAllEntries();
  return [
    {
      params: { slug: "site" },
      props: { title: SITE.tagline, label: "Tutorials, updates and news", state: "added" },
    },
    ...entries.map((entry) => ({
      params: { slug: `${entry.collection}/${entry.id}` },
      props: {
        title: entry.data.title,
        label: `${KIND_LABELS[entry.collection]}, ${PILLAR_NAMES[entry.data.pillar]}`,
        state: gutterState(entry),
      },
    })),
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const png = await renderCard(props as CardInput);
  return new Response(png as BodyInit, { headers: { "Content-Type": "image/png" } });
};
