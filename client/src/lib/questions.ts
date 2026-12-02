/**
 * The apologetics library (client/public/questions/): its manifest and its
 * pieces, the shapes scripts/build-questions-index.mjs writes and
 * scripts/validate-questions.mjs gates.
 *
 * Pending and live (scripts/lib/questions.mjs): a piece is live when it and
 * its area are; the room is live when any area is. A live page lists only
 * live things. A pending page (open by its address, for review on the
 * preview) lists the pending things beside it too, says noindex, and carries
 * the review line.
 */
import { fetchJson } from "@/lib/fetch-json";

export type QStatus = "pending" | "live";

export interface QIndexPiece {
  slug: string;
  question: string;
  blurb?: string;
  status: QStatus;
  live: boolean;
}

export interface QIndexArea {
  slug: string;
  n: number;
  title: string;
  /** One line saying what the area holds, shown in the room. */
  line?: string;
  planned: number;
  status: QStatus;
  live: boolean;
  hasPage: boolean;
  pieces: QIndexPiece[];
}

export interface QClaim {
  claim: string;
  proponent: string;
  work: string;
  year: number;
  area: string;
  slug: string;
  question: string;
  live: boolean;
}

export interface QIndex {
  roomLive: boolean;
  areas: QIndexArea[];
  claims: QClaim[];
  answers: Record<string, string>;
}

export interface QArea {
  slug: string;
  title: string;
  intro: string;
  pieces: { slug: string; question: string; blurb: string }[];
  words: { term: string; meaning: string }[];
  elsewhere: string[];
}

export type QSection =
  | { role: "objection" | "concessions" | "evidence" | "reply" | "unresolved" | "differ"; heading: string; body: string }
  | { role: "argument"; heading: string; intro: string; steps: string[]; conclusion: string; after: string; weightStep: number };

export interface QPiece {
  area: string;
  slug: string;
  status: QStatus;
  question: string;
  objectionSource: { author: string; title: string; year: number };
  shortAnswer: string;
  sections: QSection[];
  otherSide: string[];
  further: string[];
  onSite: string[];
  links: { studyNotes?: { book: string; chapter: number }[]; answers?: string[]; explorer?: string };
}

export const QUESTIONS_ROOM = "/questions";
export const QUESTIONS_CLAIMS = "/questions/claims";
export const areaHref = (area: string) => `/questions/${area}`;
export const pieceHref = (area: string, slug: string) => `/questions/${area}/${slug}`;

/** The line a pending page shows under its title. */
export const REVIEW_LINE = "This page is being reviewed and is not yet published.";

const isIndex = (x: unknown): x is QIndex => !!x && typeof x === "object" && Array.isArray((x as QIndex).areas) && Array.isArray((x as QIndex).claims);
const isArea = (x: unknown): x is QArea => !!x && typeof x === "object" && typeof (x as QArea).intro === "string" && Array.isArray((x as QArea).pieces);
const isPiece = (x: unknown): x is QPiece => !!x && typeof x === "object" && typeof (x as QPiece).shortAnswer === "string" && Array.isArray((x as QPiece).sections);

export const fetchQuestionsIndex = () => fetchJson("/questions/index.json", isIndex);
export const fetchQuestionsArea = (area: string) => fetchJson(`/questions/${area}/_area.json`, isArea);
export const fetchQuestionPiece = (area: string, slug: string) => fetchJson(`/questions/${area}/${slug}.json`, isPiece);

/** The pieces a page may list: live ones always; pending ones only on a pending page. */
export const visiblePieces = (area: QIndexArea, pagePending: boolean) => area.pieces.filter((p) => p.live || pagePending);

/**
 * The library's prose names a page and then its address in brackets:
 *   The argued answer "Why would anyone trust the Bible?" (/answers/why-would-anyone-trust-the-bible).
 *   The Study Bible's notes on John 19 (/study/bible/john/19) and Mark 14 (/study/bible/mark/14).
 * A reader should be given the name as the link and never be shown the
 * address (it was printed, underlined, on 79 pages). So the words that name
 * the page become the link and the bracket goes:
 *   - a title in quotation marks just before the address, as it stands;
 *   - a book or chapter of the Bible just before a Study Bible address;
 *   - otherwise the phrase that leads up to the address, from the last
 *     comma, semicolon or full stop (or the link before it), without a
 *     leading "and" or "or".
 * No word of the prose changes. An address with nothing before it to name it
 * stays as it was, a link that shows its address.
 */
const PATH_IN_BRACKETS = /(?<!\])\((\/[a-z0-9][^)\s]*)\)/g;
const QUOTED_TITLE = /(["\u201C][^"\u201C\u201D]*["\u201D])\s*$/;

const LONG_NAME = 70;

function nameBefore(before: string, href: string): { lead: string; name: string; rest?: string } | null {
  const text = before.replace(/\s+$/, "");
  const cut = (at: number) => ({ lead: before.slice(0, at), name: text.slice(at) });
  const quoted = QUOTED_TITLE.exec(text);
  if (quoted) return cut(quoted.index);
  const bible = /^\/study\/bible\/([1-3]-)?([a-z-]+?)s?(?:\/(\d+))?$/.exec(href);
  if (bible) {
    const book = `${bible[1] ? `${bible[1][0]} ` : ""}${bible[2].replace(/-/g, " ")}s?`;
    const found = new RegExp(`(?<![A-Za-z0-9])${book}${bible[3] ? ` ${bible[3]}` : ""}$`, "i").exec(text);
    if (found) return cut(found.index);
  }
  const stop = Math.max(text.lastIndexOf(", "), text.lastIndexOf("; "), text.lastIndexOf(". "), text.lastIndexOf(": "));
  let at = stop < 0 ? 0 : stop + 2;
  // A title in quotation marks earlier in the phrase is the page's name: "Galileo and the war," this library's page on ...
  const titled = /^\s*(["\u201C][^"\u201C\u201D]*["\u201D])/.exec(text.slice(at));
  if (titled) return { lead: text.slice(0, at) + titled[0].slice(0, titled[0].length - titled[1].length), name: titled[1], rest: text.slice(at + titled[0].length) };
  at += /^\s*(?:(?:and|or)\s+)?/.exec(text.slice(at))![0].length;
  if (text.length - at > LONG_NAME) {
    // Too long to be a name: keep the page's own name at the end of it ("... should turn to Find Help").
    const named = /(?:[A-Z][\w'\u2019]*)(?: [A-Z][\w'\u2019]*)+$/.exec(text.slice(at));
    if (named) at += named.index;
  }
  return at < text.length ? cut(at) : null;
}

export function linkPaths(md: string): string {
  let out = "";
  let last = 0;
  for (const m of Array.from(md.matchAll(PATH_IN_BRACKETS))) {
    const href = m[1];
    const named = nameBefore(md.slice(last, m.index), href);
    const found = named && !/[[\]]/.test(named.name) ? named : null; // a name that already holds a link stays as written
    out += found ? `${found.lead}[${found.name}](${href})${found.rest ?? ""}` : `${md.slice(last, m.index)}([${href}](${href}))`;
    last = m.index + m[0].length;
  }
  return out + md.slice(last);
}

/** A plain id for a heading, for the in-page contents list. */
export const sectionId = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** The same prose where no link can go (inside a card that is itself a link): the words, without the address. */
export const dropPaths = (text: string): string => text.replace(/ ?(?<!\])\((\/[a-z0-9][^)\s]*)\)/g, "");
