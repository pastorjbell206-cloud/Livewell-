/**
 * The film library's ninth and tenth series: the one-minute Shorts
 * (lib/shorts.ts) and the films remade from James's essays and sermons
 * (lib/remakes.ts). They sit beside the eight series of narrated films
 * (lib/filmLibrary.ts) in the same finder, and are chosen the same way, in
 * the address: /study/films?series=shorts, ?series=remakes.
 *
 * Kept apart from FILM_SERIES because these are not narrated films with a
 * film block on a page: a Short plays on its question page, a remade film on
 * a watch page of its own. Each count is its data's own.
 */
import { LIBRARY_PATH, type FilmProgress, type LengthId } from "./filmLibrary";
import { REMAKES, REMAKE_COUNT, remakeKey, type Remake } from "./remakes";
import { SHORT_COUNT } from "./shorts";

export type MoreId = "shorts" | "remakes";

export interface MoreSeries {
  id: MoreId;
  name: string;
  line: string;
  count: number;
  /** What one of them is called in a count: "12 one-minute answers". */
  one: string;
  many: string;
}

export const MORE_SERIES: MoreSeries[] = [
  {
    id: "shorts",
    name: "One-minute answers",
    line: "One objection from the case for the faith, answered in about a minute. Each opens on its question's own page, where the full answer is written out with its sources.",
    count: SHORT_COUNT,
    one: "one-minute answer",
    many: "one-minute answers",
  },
  {
    id: "remakes",
    name: "From James's essays and sermons",
    line: "His own words from a book, essays, sermons and a podcast, cut to a few minutes and read aloud.",
    count: REMAKE_COUNT,
    one: "film from James's essays and sermons",
    many: "films from James's essays and sermons",
  },
];

export const moreById = (id: string | null | undefined): MoreSeries | undefined => MORE_SERIES.find((m) => m.id === id);

/** Which of the two the address names, if either. */
export function readMore(search: string): MoreId | null {
  return moreById(new URLSearchParams(search).get("series"))?.id ?? null;
}

/** The library's address with one of the two chosen. */
export function moreHref(id: MoreId, filter: { length?: LengthId | null; q?: string } = {}): string {
  const p = new URLSearchParams({ series: id });
  if (filter.length) p.set("length", filter.length);
  if (filter.q?.trim()) p.set("q", filter.q.trim());
  return `${LIBRARY_PATH}?${p.toString()}`;
}

/** "12 one-minute answers", "1 film from James's essays and sermons". */
export const counted = (m: MoreSeries, n: number): string => `${n} ${n === 1 ? m.one : m.many}`;

/** Remade films begun and not finished, the latest first, for "Continue watching". */
export function unfinishedRemakes(progress: FilmProgress): { remake: Remake; t: number; at: number }[] {
  return REMAKES.map((remake) => ({ remake, p: progress[remakeKey(remake.slug)] }))
    .filter((x) => x.p && !x.p.done && x.p.t >= 5)
    .sort((a, b) => b.p!.at - a.p!.at)
    .map((x) => ({ remake: x.remake, t: x.p!.t, at: x.p!.at }));
}
