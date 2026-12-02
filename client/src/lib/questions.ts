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

/** A run of capital words and numbers at the end of a string: "Find Help", "Psalm 88". */
const NAME_RUN = /((?:[A-Z][A-Za-zÀ-ÿ0-9'’]*|\d+[\d:–-]*)(?: (?:[A-Z][A-Za-zÀ-ÿ0-9'’]*|\d+[\d:–-]*|of|the|and|to|in|for))*)$/;

/**
 * The words just before "(/an/address)" that name the page it opens, and how
 * many characters of the text they take up; null when nothing there names it.
 * In order: a title in quotation marks; the words the address itself ends in
 * ("losing a child" before /wisdom/losing-a-child, "Romans 1" before
 * /study/bible/romans/1); a name in capitals that shares a word with the
 * address ("Find Help", "Psalm 88"); the same named as a page ("the site's
 * Find Help page"); and last the short clause the address closes ("The other
 * questions in this area").
 */
function nameBefore(before: string, href: string): { take: number; md: string } | null {
  if (!before.endsWith(" ")) return null;
  const t = before.slice(0, -1);
  const quoted = t.match(/(["“])([^"“”\n]{2,280})(["”])$/);
  if (quoted) return { take: quoted[0].length + 1, md: `${quoted[1]}[${quoted[2]}](${href})${quoted[3]}` };
  const segs = href.split("#")[0].split("/").filter(Boolean);
  const tails = [segs.slice(-2).join(" "), segs[segs.length - 1] ?? ""].map((x) => x.replace(/-/g, " "));
  for (const tail of tails) {
    if (tail.length > 2 && t.toLowerCase().endsWith(tail) && !/[A-Za-zÀ-ÿ0-9]/.test(t[t.length - tail.length - 1] ?? " ")) {
      let words = t.slice(t.length - tail.length);
      // A name keeps the capital words in front of it ("Find" before "Help", "The" before "Nicene Creed").
      if (/^[A-Z]/.test(words)) {
        const lead = t.slice(0, t.length - words.length).match(/((?:[A-Z][A-Za-zÀ-ÿ'’]* )+)$/);
        if (lead) words = lead[1] + words;
      }
      return { take: words.length + 1, md: `[${words}](${href})` };
    }
  }
  const run = t.match(NAME_RUN);
  if (run && /^[A-Z]/.test(run[1]) && run[1].length > 2) {
    const addr = segs.join(" ").replace(/-/g, " ").split(" ").filter((w) => w.length > 2);
    const shares = run[1].toLowerCase().split(" ").some((w) => w.length > 2 && addr.some((a) => a === w || a === `${w}s`));
    if (shares) return { take: run[1].length + 1, md: `[${run[1]}](${href})` };
  }
  const page = t.match(/([A-Z][A-Za-zÀ-ÿ'’]*(?: [A-Z][A-Za-zÀ-ÿ'’]*)*) page$/);
  if (page) return { take: page[0].length + 1, md: `[${page[1]}](${href}) page` };
  const cut = Math.max(...[". ", "; ", ": ", ", ", " and ", " or ", "\n"].map((b) => { const i = t.lastIndexOf(b); return i < 0 ? 0 : i + b.length; }));
  const clause = t.slice(cut);
  if (clause.length >= 3 && clause.length <= 80 && !/[[\]()*_]/.test(clause)) return { take: clause.length + 1, md: `[${clause}](${href})` };
  return null;
}

/**
 * A site path written in the prose as "(/answers/...)" becomes a link. The
 * link is put on the words that name the page ("Romans 1", a quoted title,
 * "Find Help"), and the bare address is no longer printed; no other word on
 * the page changes. Where nothing before the address names it, the address
 * itself stays as the link's text.
 */
export const linkPaths = (md: string) => {
  const re = /(?<!\])\((\/[a-z0-9][^)\s]*)\)/g;
  let out = "";
  let last = 0;
  for (let m = re.exec(md); m; m = re.exec(md)) {
    const before = md.slice(last, m.index);
    const href = m[1];
    const named = nameBefore(before, href);
    out += named ? before.slice(0, before.length - named.take) + named.md : `${before}([${href}](${href}))`;
    last = m.index + m[0].length;
  }
  return out + md.slice(last);
};

/** A plain id for a heading, for the in-page contents list. */
export const sectionId = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
