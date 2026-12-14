// Groups updates and news into ISO weeks (Monday to Sunday) for the weekly digest.
import { getEntries, type AnyEntry } from "./content";

export interface Week {
  id: string; // "2026-w50"
  start: Date; // Monday, UTC
  end: Date; // Sunday, UTC
  entries: AnyEntry[];
}

function isoWeek(date: Date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day); // Thursday decides the year
  const year = d.getUTCFullYear();
  const week = Math.ceil(((d.valueOf() - Date.UTC(year, 0, 1)) / 86_400_000 + 1) / 7);
  return { year, week };
}

function mondayOf(date: Date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() || 7) - 1));
  return d;
}

export async function getWeeks(): Promise<Week[]> {
  const entries = [...(await getEntries("updates")), ...(await getEntries("news"))] as AnyEntry[];
  const weeks = new Map<string, Week>();
  for (const entry of entries) {
    const { year, week } = isoWeek(entry.data.date);
    const id = `${year}-w${String(week).padStart(2, "0")}`;
    if (!weeks.has(id)) {
      const start = mondayOf(entry.data.date);
      const end = new Date(start.valueOf() + 6 * 86_400_000);
      weeks.set(id, { id, start, end, entries: [] });
    }
    weeks.get(id)!.entries.push(entry);
  }
  return [...weeks.values()]
    .map((w) => ({
      ...w,
      entries: w.entries.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf()),
    }))
    .sort((a, b) => b.start.valueOf() - a.start.valueOf());
}

export const weekLabel = (w: Week) => {
  const opts = { day: "numeric", month: "long", timeZone: "UTC" } as const;
  return `${w.start.toLocaleDateString("en-GB", opts)} to ${w.end.toLocaleDateString("en-GB", { ...opts, year: "numeric" })}`;
};
