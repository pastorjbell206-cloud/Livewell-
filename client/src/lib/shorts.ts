/**
 * The one-minute Shorts: a minute of film on one objection, each belonging to
 * a page of the case for the faith (/questions/<area>/<slug>). James,
 * 2026-12-01: "Host on the site": the site's own player, the files in the
 * site's video store.
 *
 * Nothing about a Short is typed here. client/src/data/shorts.json is written
 * by scripts/build-shorts.mjs from the Shorts' own scripts (drift-checked in
 * CI); the spoken words are a second file, loaded only when someone reads or
 * searches them. What was watched joins the films' own record on the device
 * (livewell-progress-films-v1), under "short:<id>".
 */
import data from "@/data/shorts.json";
import { lengthOf, plain, type FilmProgress, type LengthId } from "./filmLibrary";
import { cardPicture, type CardPicture } from "./filmThumbs";
import { videoHost } from "./videoHost";

export interface Short {
  id: string;
  /** The script's own title. */
  title: string;
  /** The line the Short opens on, and its name on a card. */
  hookTitle: string;
  /** The question page it belongs to. */
  page: string;
  seconds: number;
  /** Its page sends a reader to Find Help: nothing further is offered after it. */
  care?: boolean;
}
export interface ShortArea {
  slug: string;
  title: string;
}
export interface ShortLine {
  text: string;
  ref?: string;
}
export type ShortWords = Record<string, ShortLine[]>;

const DATA = data as { host: string; areas: ShortArea[]; shorts: Short[] };
const HOST = videoHost(DATA.host);

/** Every Short, in the site's order: area, page, then the Short's own number. */
export const SHORTS: Short[] = DATA.shorts;
export const SHORT_COUNT = SHORTS.length;
/** The areas of the case for the faith that have Shorts, in the library's order. */
export const SHORT_AREAS: ShortArea[] = DATA.areas;

const BY_ID = new Map(SHORTS.map((s) => [s.id, s]));
const BY_PAGE = new Map<string, Short[]>();
for (const s of SHORTS) BY_PAGE.set(s.page, [...(BY_PAGE.get(s.page) ?? []), s]);

export const shortById = (id: string | null | undefined): Short | undefined => BY_ID.get(id ?? "");
/** The Shorts of one question page, in order. */
export const shortsOn = (page: string): Short[] => BY_PAGE.get(page) ?? [];
export const areaOf = (s: Short): string => s.page.split("/")[2];
export const shortsInArea = (shorts: Short[], area: string): Short[] => shorts.filter((s) => areaOf(s) === area);

export const shortVideo = (id: string): string => `${HOST}/${id}.mp4`;
export const shortCover = (id: string): string => `${HOST}/${id}-cover.jpg`;
/** The picture a Short's card shows: the small copy of its cover where the store holds one. */
export const shortPicture = (id: string): CardPicture => cardPicture("shorts", id, shortCover(id), true);

/** The id of the row on a question page, and the address that opens a Short there, ready to play. */
export const SHORTS_ANCHOR = "short-answers";
export const SHORT_PARAM = "short";
export const shortHref = (s: Short): string => `${s.page}?${SHORT_PARAM}=${encodeURIComponent(s.id)}#${SHORTS_ANCHOR}`;

/** A Short's key in the films' record on the device. */
export const shortKey = (id: string): string => `short:${id}`;
export const watchedShort = (progress: FilmProgress, id: string): boolean => Boolean(progress[shortKey(id)]?.done);

/** The spoken words of every Short, fetched once, and only when asked for. */
let words: Promise<ShortWords> | null = null;
export function loadShortWords(): Promise<ShortWords> {
  return (words ??= import("@/data/short-words.json").then((m) => m.default as ShortWords));
}

export interface ShortHit {
  short: Short;
  /** The spoken line that matched, when the hook and title did not. */
  heard?: string;
}

/** The Shorts a length and a search leave: every word typed, in the hook, the title or one spoken line. */
export function findShorts(filter: { length: LengthId | null; q: string }, spoken?: ShortWords | null): ShortHit[] {
  const pool = SHORTS.filter((s) => !filter.length || lengthOf(s.seconds) === filter.length);
  const terms = plain(filter.q).split(" ").filter(Boolean);
  if (!terms.length) return pool.map((short) => ({ short }));
  const has = (text: string) => {
    const t = ` ${plain(text)}`;
    return terms.every((w) => t.includes(` ${w}`));
  };
  const named: ShortHit[] = [];
  const said: ShortHit[] = [];
  for (const short of pool) {
    if (has(`${short.hookTitle} ${short.title}`)) named.push({ short });
    else {
      const heard = spoken?.[short.id]?.find((l) => has(l.text));
      if (heard) said.push({ short, heard: heard.text });
    }
  }
  return [...named, ...said];
}
