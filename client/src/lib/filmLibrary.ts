/**
 * The film library: every narrated film on the site, by series, as one list
 * (/study/films), with the previous and next film of a series for the film
 * block (components/NarratedFilmBody.tsx).
 *
 * Nothing about a film is typed here. The cards, each film's series and each
 * series' order are client/src/data/narrated-film-library.json, written by
 * scripts/build-narrated-films.mjs with the rule in
 * scripts/lib/film-series.mjs (drift-checked in CI). Every count the site
 * shows of the films is read from that data.
 *
 * What a reader has watched stays on the device (livewell-progress-films-v1,
 * through lib/storage.ts): where a film was left, and whether it was finished.
 */
import data from "@/data/narrated-film-library.json";
import { cardPicture, type CardPicture } from "./filmThumbs";
import { readStoredJSON, writeStoredJSON } from "./storage";

export type SeriesId = "story" | "books" | "believe" | "questions" | "reliable" | "ideas" | "stories" | "history";
export type LengthId = "short" | "medium" | "long";

export interface FilmCard {
  slug: string;
  title: string;
  /** One line under the name on a card: the film's own text (an Explorer film's own line, else its first spoken sentences). */
  line: string;
  /** The page the film sits on. */
  page: string;
  seconds: number;
  series: SeriesId;
  /** The film's page is a care page (data/sensitive-pages.json): its block offers no further films. */
  care?: boolean;
}

export interface FilmSeries {
  id: SeriesId;
  name: string;
  line: string;
  /** The series' films, in watching order. */
  films: string[];
}

const LIBRARY = data as { posters: string; series: FilmSeries[]; films: FilmCard[] };

/** Every live film, in the order it went live (oldest first). */
export const FILMS: FilmCard[] = LIBRARY.films;
/** The series, in the library's order. */
export const FILM_SERIES: FilmSeries[] = LIBRARY.series;
/** How many narrated films are live. */
export const FILM_COUNT = FILMS.length;

const BY_SLUG = new Map(FILMS.map((f) => [f.slug, f]));
const SERIES_BY_ID = new Map(FILM_SERIES.map((s) => [s.id, s]));

export const filmBySlug = (slug: string): FilmCard | undefined => BY_SLUG.get(slug);
export const seriesById = (id: string | null | undefined): FilmSeries | undefined => SERIES_BY_ID.get(id as SeriesId);

/** A series' films as cards, in watching order. */
export function filmsIn(id: SeriesId): FilmCard[] {
  return (SERIES_BY_ID.get(id)?.films ?? []).map((s) => BY_SLUG.get(s)!).filter(Boolean);
}

/** The newest films, newest first. */
export function newestFilms(n: number): FilmCard[] {
  return FILMS.slice(-n).reverse();
}

export const posterFor = (slug: string): string => `${LIBRARY.posters}/${slug}-poster.jpg`;
/** The picture a film's card shows: the small copy of its poster where the store holds one. */
export const filmPicture = (slug: string): CardPicture => cardPicture("films", slug, posterFor(slug));

/** The id the film block carries on its page, so a link can land on the film. */
export const FILM_ANCHOR = "film";
/** Where a film is watched: its own page, at the film. */
export const filmPageHref = (f: FilmCard): string => (f.page.startsWith("/study/explorer/watch/") ? f.page : `${f.page}#${FILM_ANCHOR}`);

/* ── Lengths ─────────────────────────────────────────────────────────── */

export const FILM_LENGTHS: { id: LengthId; name: string }[] = [
  { id: "short", name: "Under 2 min" },
  { id: "medium", name: "2 to 4 min" },
  { id: "long", name: "Over 4 min" },
];
const LENGTH_IDS = new Set<string>(FILM_LENGTHS.map((l) => l.id));

/** Which of the three lengths a film is (the same rule as scripts/lib/film-series.mjs). */
export function lengthOf(seconds: number): LengthId {
  return seconds < 120 ? "short" : seconds <= 240 ? "medium" : "long";
}

/** "4:05", for a card. */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** "4 minutes 5 seconds", for a screen reader. */
export function spokenLength(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return [m ? `${m} minute${m === 1 ? "" : "s"}` : "", s ? `${s} second${s === 1 ? "" : "s"}` : ""].filter(Boolean).join(" ");
}

/** "About 2 hours" or "About 40 minutes": what a whole series comes to. */
export function runningTime(films: FilmCard[]): string {
  const minutes = Math.round(films.reduce((n, f) => n + f.seconds, 0) / 60);
  if (minutes < 90) return `About ${minutes} minutes`;
  const half = Math.round(minutes / 30) / 2;
  return `About ${String(half).replace(".5", " and a half")} hours`;
}

/* ── The filter, kept in the address ─────────────────────────────────── */

export interface FilmFilter {
  series: SeriesId | null;
  length: LengthId | null;
  q: string;
  /** A book of the Bible, by its slug ("john"): only the films on that book (lib/bookFilms.ts). */
  book?: string | null;
}

export const NO_FILTER: FilmFilter = { series: null, length: null, q: "" };

/** Read a filter from a query string; anything it does not know is ignored. */
export function readFilter(search: string): FilmFilter {
  const p = new URLSearchParams(search);
  const series = p.get("series");
  const length = p.get("length");
  const book = p.get("book");
  return {
    series: series && SERIES_BY_ID.has(series as SeriesId) ? (series as SeriesId) : null,
    length: length && LENGTH_IDS.has(length) ? (length as LengthId) : null,
    q: (p.get("q") ?? "").slice(0, 80),
    // only when the address names one, so a filter without a book is the three fields it always was
    ...(book && /^[a-z0-9-]{1,40}$/.test(book) ? { book } : {}),
  };
}

export const LIBRARY_PATH = "/study/films";

/** The library's address with a filter on. */
export function libraryHref(filter: Partial<FilmFilter> = {}): string {
  const p = new URLSearchParams();
  if (filter.book) p.set("book", filter.book);
  if (filter.series) p.set("series", filter.series);
  if (filter.length) p.set("length", filter.length);
  if (filter.q?.trim()) p.set("q", filter.q.trim());
  const s = p.toString();
  return s ? `${LIBRARY_PATH}?${s}` : LIBRARY_PATH;
}

export const isFiltered = (f: FilmFilter): boolean => Boolean(f.series || f.length || f.q.trim() || f.book);

/* ── Search: titles at once, spoken words once they have loaded ──────── */

/** slug -> every line the film speaks or shows. */
export type FilmWords = Record<string, string[]>;

/** Lower case, plain quotes, no punctuation: so "cant" finds "can't" and "God's" finds "gods". */
export function plain(s: string): string {
  return s
    .toLowerCase()
    .replace(/[‘’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * The spoken words of every film, loaded only when someone starts a search
 * (the same file the film block reads, so it is fetched once).
 */
export async function loadFilmWords(): Promise<FilmWords> {
  const m = await import("@/data/narrated-films.json");
  const films = (m.default as { films: { slug: string; lines: { text: string }[] }[] }).films;
  return Object.fromEntries(films.map((f) => [f.slug, f.lines.map((l) => l.text)]));
}

export interface FilmHit {
  film: FilmCard;
  /** The spoken line that matched, when the title did not. */
  heard?: string;
}

/**
 * The films a filter leaves, in library order (series by series). A search
 * matches every word typed, in the title or in one spoken line; titles first.
 *
 * `onBook` is the list of films on the filter's book (lib/bookFilms.ts), in
 * its own order, the book's own film first; while it has not arrived
 * (undefined) or the book has none, a book filter leaves nothing.
 */
export function findFilms(filter: FilmFilter, words?: FilmWords | null, onBook?: string[] | null): FilmHit[] {
  const inSeries = filter.series ? filmsIn(filter.series) : FILM_SERIES.flatMap((s) => filmsIn(s.id));
  const from = filter.book ? (onBook ?? []).map((slug) => inSeries.find((f) => f.slug === slug)).filter((f): f is FilmCard => Boolean(f)) : inSeries;
  const pool = from.filter((f) => !filter.length || lengthOf(f.seconds) === filter.length);
  const terms = plain(filter.q).split(" ").filter(Boolean);
  if (!terms.length) return pool.map((film) => ({ film }));
  const has = (text: string) => {
    const t = ` ${plain(text)}`;
    return terms.every((w) => t.includes(` ${w}`));
  };
  const inTitle: FilmHit[] = [];
  const inWords: FilmHit[] = [];
  for (const film of pool) {
    if (has(film.title)) inTitle.push({ film });
    else {
      const heard = words?.[film.slug]?.find(has);
      if (heard) inWords.push({ film, heard });
    }
  }
  return [...inTitle, ...inWords];
}

/* ── Previous and next within a series ───────────────────────────────── */

export interface SeriesPlace {
  series: FilmSeries;
  /** 1-based place in the series. */
  at: number;
  prev: FilmCard | null;
  next: FilmCard | null;
}

/** Where a film sits in its series, and the films either side of it. */
export function placeInSeries(slug: string): SeriesPlace | null {
  const film = BY_SLUG.get(slug);
  const series = film && SERIES_BY_ID.get(film.series);
  if (!film || !series) return null;
  const i = series.films.indexOf(slug);
  if (i < 0) return null;
  return {
    series,
    at: i + 1,
    prev: i > 0 ? (BY_SLUG.get(series.films[i - 1]) ?? null) : null,
    next: i < series.films.length - 1 ? (BY_SLUG.get(series.films[i + 1]) ?? null) : null,
  };
}

/* ── "Up next": a film the reader pressed Play for on another page ──── */

let arriving: { key: string; at: number } | null = null;

/** Play was pressed for a film that sits on another page: its player starts when that page opens. */
export function playOnArrival(key: string, now = Date.now()): void {
  arriving = { key, at: now };
}

/** Whether Play was pressed for this film a moment ago, on the page before. Never true on a plain visit. */
export function arrivedToPlay(key: string, now = Date.now()): boolean {
  return arriving !== null && arriving.key === key && now - arriving.at < 4000;
}

/* ── What this device has watched ────────────────────────────────────── */

export const FILM_PROGRESS_KEY = "livewell-progress-films-v1";

export interface FilmProgressEntry {
  /** Seconds in, where the film was left. */
  t: number;
  /** Watched to the end. */
  done: boolean;
  /** When it was last watched (ms). */
  at: number;
}
export type FilmProgress = Record<string, FilmProgressEntry>;

const isEntry = (x: unknown): x is FilmProgressEntry =>
  typeof x === "object" && x !== null && typeof (x as FilmProgressEntry).t === "number" && typeof (x as FilmProgressEntry).done === "boolean" && typeof (x as FilmProgressEntry).at === "number";
const isProgress = (x: unknown): x is FilmProgress => typeof x === "object" && x !== null && !Array.isArray(x) && Object.values(x).every(isEntry);

export function readFilmProgress(): FilmProgress {
  return readStoredJSON(FILM_PROGRESS_KEY, isProgress, {});
}

/** Note where a film was left, or that it was finished. A finished film stays finished. */
export function noteFilmProgress(slug: string, seconds: number, done: boolean, now = Date.now()): boolean {
  const all = readFilmProgress();
  const was = all[slug];
  all[slug] = { t: done ? 0 : Math.max(0, Math.floor(seconds)), done: done || Boolean(was?.done), at: now };
  return writeStoredJSON(FILM_PROGRESS_KEY, all);
}

/** Films begun and not finished, the latest first: "Continue watching". */
export function unfinishedFilms(progress: FilmProgress): { film: FilmCard; t: number }[] {
  return Object.entries(progress)
    .filter(([slug, p]) => !p.done && p.t >= 5 && BY_SLUG.has(slug))
    .sort((a, b) => b[1].at - a[1].at)
    .map(([slug, p]) => ({ film: BY_SLUG.get(slug)!, t: p.t }));
}
