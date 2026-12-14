// One feed item per week, listing that week's updates and news. Newsletter services that turn
// RSS into email (for example Buttondown or Mailchimp's RSS campaigns) can send it as is.
import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { SITE } from "@/config";
import { entryUrl } from "@/lib/content";
import { getWeeks, weekLabel } from "@/lib/digest";

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL(import.meta.env.SITE);
  const weeks = await getWeeks();
  return rss({
    title: `Weekly digest | ${SITE.title}`,
    description: "Every update and news item from the week, in one place.",
    site: base,
    trailingSlash: true,
    items: weeks.slice(0, 26).map((w) => ({
      title: `Week of ${weekLabel(w)}`,
      link: `/digest/${w.id}/`,
      // Feeds need a date; use the end of the week, when the digest is complete.
      pubDate: w.end,
      content:
        "<ul>" +
        w.entries
          .map(
            (e) =>
              `<li><a href="${new URL(entryUrl(e), base)}">${escape(e.data.title)}</a>: ${escape(e.data.description)}</li>`,
          )
          .join("") +
        "</ul>",
    })),
  });
};
