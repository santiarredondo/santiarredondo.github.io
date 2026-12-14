// Calendar feed of retirement dates. Subscribe to https://<site>/retirements.ics in Outlook or
// Google Calendar to see each retirement as an all-day event, linking back to the update.
import type { APIRoute } from "astro";
import { SITE } from "@/config";
import { entryUrl } from "@/lib/content";
import { getRetirements } from "@/lib/retirements";

const escape = (s: string) =>
  s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const ymd = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, "");
// Lines longer than 75 octets are folded: CRLF then a space (RFC 5545, section 3.1).
const fold = (line: string) => {
  const out: string[] = [];
  let rest = line;
  while (Buffer.byteLength(rest) > 75) {
    let cut = 75;
    while (Buffer.byteLength(rest.slice(0, cut)) > 75) cut--;
    out.push(rest.slice(0, cut));
    rest = " " + rest.slice(cut);
  }
  out.push(rest);
  return out.join("\r\n");
};

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL(import.meta.env.SITE);
  const host = base.host;
  const { dated } = await getRetirements();
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const events = dated.flatMap((r) => {
    const start = r.data.releaseDate!;
    const end = new Date(start.valueOf() + 86_400_000);
    const url = new URL(entryUrl(r), base).toString();
    return [
      "BEGIN:VEVENT",
      `UID:${r.id}@${host}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(start)}`,
      `DTEND;VALUE=DATE:${ymd(end)}`,
      `SUMMARY:${escape(`${r.data.status === "retired" ? "Retired" : "Retiring"}: ${r.data.title}`)}`,
      `DESCRIPTION:${escape(`${r.data.description}${r.data.actionRequired ? " Action required." : ""}\n${url}`)}`,
      `URL:${url}`,
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    ];
  });
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${host}//Retirement radar//EN`,
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escape(`Retirements | ${SITE.title}`)}`,
    ...events,
    "END:VCALENDAR",
  ]
    .map(fold)
    .join("\r\n");
  return new Response(body + "\r\n", {
    headers: { "Content-Type": "text/calendar; charset=utf-8" },
  });
};
