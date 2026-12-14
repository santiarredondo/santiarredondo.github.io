// Serves each file listed in an item's metadata.json as a static download.
import type { APIRoute, GetStaticPaths } from "astro";
import { getCatalog, readItemFile } from "@/lib/catalog";

export const getStaticPaths = (async () =>
  (await getCatalog()).flatMap((item) =>
    item.data.files.map((file) => ({
      params: { item: item.id, path: file.path },
      props: { item, path: file.path },
    })),
  )) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  new Response(readItemFile(props.item, props.path), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
