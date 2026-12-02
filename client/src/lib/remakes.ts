/**
 * The films remade from James's own essays, sermons and book: his words, cut
 * down and read aloud, each with a watch page of its own
 * (/study/films/watch/<slug>).
 *
 * Nothing about a film is typed here. client/src/data/remakes.json is written
 * by scripts/build-shorts.mjs from each film's own Script.md (drift-checked
 * in CI): its title, its length, what it was made from, and the page of the
 * site it belongs to where one exists (a book on the shelf, an essay that is
 * public). The words are a second file, loaded by the watch page. What was
 * watched joins the films' record on the device, under "remake:<slug>".
 */
import data from "@/data/remakes.json";
import { lengthOf, plain, type FilmProgress, type LengthId } from "./filmLibrary";
import { cardPicture, type CardPicture } from "./filmThumbs";
import { videoHost } from "./videoHost";

export interface Remake {
  slug: string;
  title: string;
  seconds: number;
  /** Taller than wide (made as a Short). */
  vertical?: boolean;
  /** What its words were taken from, as its Script.md says. */
  source: { kind: "book" | "essay" | "podcast" | "sermon" | "post"; name: string };
  /** The page of the site it belongs to. */
  page?: { href: string; title: string };
}
export interface RemakeLine {
  text: string;
  /** A Scripture quotation's reference, as the script gives it. */
  ref?: string;
}
export interface RemakeSection {
  title: string;
  lines: RemakeLine[];
}
export type RemakeWords = Record<string, RemakeSection[]>;

const DATA = data as { host: string; remakes: Remake[] };
const HOST = videoHost(DATA.host);

/** Every remade film, in the order they were made. */
export const REMAKES: Remake[] = DATA.remakes;
export const REMAKE_COUNT = REMAKES.length;

export const remakeBySlug = (slug: string | null | undefined): Remake | undefined => REMAKES.find((r) => r.slug === slug);
/** The remade films that belong to a page of the site (a book's page). */
export const remakesFor = (page: string): Remake[] => REMAKES.filter((r) => r.page?.href === page);

export const REMAKE_WATCH = "/study/films/watch";
export const remakeHref = (r: Remake): string => `${REMAKE_WATCH}/${r.slug}`;
export const remakeVideo = (slug: string): string => `${HOST}/${slug}.mp4`;
export const remakePoster = (slug: string): string => `${HOST}/${slug}-poster.jpg`;
/** The picture a remade film's card shows: the small copy of its poster where the store holds one. */
export const remakePicture = (r: Remake): CardPicture => cardPicture("remakes", r.slug, remakePoster(r.slug), Boolean(r.vertical));

export const remakeKey = (slug: string): string => `remake:${slug}`;
export const watchedRemake = (progress: FilmProgress, slug: string): boolean => Boolean(progress[remakeKey(slug)]?.done);

/** "From the book A Higher Allegiance": what a film was made from, in the script's own naming. */
export function sourceLine(r: Remake): string {
  if (r.source.kind === "book") return `From the book ${r.page?.title ?? r.source.name}`;
  if (r.source.kind === "post") return `From a Facebook post of ${r.source.name}`;
  return `From the ${r.source.kind} “${r.source.name}”`;
}

let words: Promise<RemakeWords> | null = null;
export function loadRemakeWords(): Promise<RemakeWords> {
  return (words ??= import("@/data/remake-words.json").then((m) => m.default as RemakeWords));
}

export interface RemakeHit {
  remake: Remake;
  heard?: string;
}

/** The remade films a length and a search leave: titles first, then a spoken line. */
export function findRemakes(filter: { length: LengthId | null; q: string }, spoken?: RemakeWords | null): RemakeHit[] {
  const pool = REMAKES.filter((r) => !filter.length || lengthOf(r.seconds) === filter.length);
  const terms = plain(filter.q).split(" ").filter(Boolean);
  if (!terms.length) return pool.map((remake) => ({ remake }));
  const has = (text: string) => {
    const t = ` ${plain(text)}`;
    return terms.every((w) => t.includes(` ${w}`));
  };
  const named: RemakeHit[] = [];
  const said: RemakeHit[] = [];
  for (const remake of pool) {
    if (has(remake.title)) named.push({ remake });
    else {
      const heard = spoken?.[remake.slug]?.flatMap((s) => s.lines).find((l) => has(l.text));
      if (heard) said.push({ remake, heard: heard.text });
    }
  }
  return [...named, ...said];
}
