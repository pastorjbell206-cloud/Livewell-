/**
 * The Skeptic's Track — one source of truth for the argument-ordered front
 * door written for skeptics (rendered at /skeptic-track).
 *
 * Each stop points at a real, published essay by slug. A stop whose `slug` is
 * `null` has no essay yet: the track page renders it as a visible, non-clickable
 * "In progress" state (never a bare clickable promise), and the whole track's
 * entry points across the site are suppressed until every stop is filled.
 *
 * SKEPTIC_TRACK_LIVE is the honesty gate. Home, About, Help, and Family import
 * it and only advertise the track when it is true. It flips automatically the
 * moment the last `null` slug is filled in. scripts/validate-skeptic-track.mjs
 * enforces that every non-null slug resolves to a real static-library essay, so
 * a wired stop can never quietly dead-end. A stop whose essay is off the public
 * shelf counts as unfinished too: the page shows it as "Essay in progress".
 */
import { isPublicEssay } from "./shelf";

/**
 * The twelve-session track for the skeptic (/tracks/skeptical), by its own
 * title and length in client/public/tracks/skeptical.json; /skeptics offers
 * it under its main button, and hq.test.tsx holds both to the file.
 */
export const SKEPTICAL_TRACK = { slug: "skeptical", title: "Weigh the case for yourself", sessions: 12 };

export interface SkepticStop {
  /** Slug of the real essay for this stop, or null if not yet written. */
  slug: string | null;
  title: string;
  pitch: string;
}

export const SKEPTIC_STOPS: SkepticStop[] = [
  {
    slug: "the-atheist-in-the-pulpit",
    title: "1. The questions that actually matter.",
    pitch:
      "Most defenses of Christianity answer questions skeptics aren't asking. Here are the ones that actually land, from a pastor who held them himself.",
  },
  {
    slug: "what-new-atheists-got-right",
    title: "2. What secular explanations still have to explain.",
    pitch:
      "The case for atheism is stronger than the church admits. It also leaves real things uncovered. Both can be true.",
  },
  {
    slug: "if-god-is-good-why-suffering",
    title: "3. The problem of suffering, honestly.",
    pitch:
      "The standard apologetic responses are too clean. The biblical responses are messier, and more livable.",
  },
  {
    slug: "did-the-resurrection-happen",
    title: "4. The historical Jesus, without the shortcuts.",
    pitch:
      "What you can defend historically. What you can't. What changes if the resurrection happened.",
  },
  {
    slug: "why-trust-the-bible",
    title: "5. The Bible without the marketing.",
    pitch:
      "Where the Bible came from, what the manuscripts show, and why Christians trust it, with the hard questions left in.",
  },
  {
    slug: "can-you-be-good-without-god",
    title: "6. Morality without God, and with him.",
    pitch:
      "The argument that you can't be moral without God is bad and embarrassing. The argument that morality points somewhere is better.",
  },
  {
    slug: "the-cost-of-following",
    title: "7. What following this actually costs.",
    pitch:
      "If you take this seriously, here is what changes. Not your weekend. Your money, your final say over your own life, your right to define yourself.",
  },
];

/** A stop a reader can open: its essay exists and is on the public shelf (lib/shelf.ts). */
export function isStopReadable(stop: SkepticStop): boolean {
  return stop.slug !== null && isPublicEssay(stop.slug);
}

/**
 * True only when every stop resolves to an essay on the public shelf. The
 * site advertises the track (nav cards, CTAs, the sitemap) only while this
 * holds; otherwise those entry points are hidden so nothing points a reader
 * at a track whose essays answer with a retired or pending notice.
 */
export const SKEPTIC_TRACK_LIVE: boolean = SKEPTIC_STOPS.every(isStopReadable);
