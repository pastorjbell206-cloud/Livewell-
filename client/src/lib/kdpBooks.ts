/**
 * The books James is bringing to Amazon. Their Kindle and paperback ASINs are
 * read from data/amazon.json, and only for a book marked "live" there. A
 * filled ASIN is the only thing that turns a slot into an Amazon link
 * (shared/amazonAssociate.ts, tag livewell0b41-20).
 */
import { amazonProductUrl } from "@shared/amazonAssociate";
import { PRESS_BOOKS, amazonListing } from "@/lib/pressBooks";

export type KdpShelf = "flagship" | "soon";

export interface KdpBook {
  slug: string;
  title: string;
  subtitle: string;
  blurb: string;
  /** The book's own page, when the site has one. */
  href: string | null;
  cover: string | null;
  alt: string;
  /** Flagship books show Kindle and paperback slots. The others are not for sale. */
  shelf: KdpShelf;
  /** James has submitted it and Amazon is reviewing it. */
  inReview: boolean;
  kindleAsin: string;
  paperbackAsin: string;
}

function amazonState(slug: string) {
  const { status, kindleAsin, paperbackAsin } = amazonListing(slug);
  const live = status === "live";
  return {
    inReview: status === "in-review",
    kindleAsin: live ? kindleAsin : "",
    paperbackAsin: live ? paperbackAsin : "",
  };
}

const allegiance = PRESS_BOOKS["a-higher-allegiance"];
const spots = PRESS_BOOKS["blind-spots"];
const believe = PRESS_BOOKS["why-believe"];

export const KDP_BOOKS: KdpBook[] = [
  {
    slug: "the-end-of-christian-america",
    title: "The End of Christian America",
    subtitle: PRESS_BOOKS["the-end-of-christian-america"].subtitle,
    blurb: "What faithfulness looks like when a Christian culture is no longer the air everyone breathes.",
    href: "/books/the-end-of-christian-america",
    cover: "/covers/press/the-end-of-christian-america-400.webp",
    alt: "The End of Christian America, by James Bell",
    shelf: "flagship",
    ...amazonState("the-end-of-christian-america"),
  },
  {
    slug: "a-higher-allegiance",
    title: "A Higher Allegiance",
    subtitle: allegiance.subtitle,
    blurb: "The cross is not the mascot of a party.",
    href: "/books/a-higher-allegiance",
    cover: allegiance.cover400,
    alt: allegiance.alt,
    shelf: "flagship",
    ...amazonState("a-higher-allegiance"),
  },
  {
    slug: "blind-spots",
    title: "Blind Spots",
    subtitle: spots.subtitle,
    blurb: "What sincere readers miss, and how to see it.",
    href: "/books/blind-spots",
    cover: spots.cover400,
    alt: spots.alt,
    shelf: "soon",
    ...amazonState("blind-spots"),
  },
  {
    slug: "why-believe",
    title: "Why Believe?",
    subtitle: believe.subtitle,
    blurb: "The hard questions, stated fairly, then answered.",
    href: "/books/why-believe",
    cover: believe.cover400,
    alt: believe.alt,
    shelf: "soon",
    ...amazonState("why-believe"),
  },
];


export function kdpKindleUrl(book: KdpBook): string | null {
  return amazonProductUrl(book.kindleAsin);
}

export function kdpPaperbackUrl(book: KdpBook): string | null {
  return amazonProductUrl(book.paperbackAsin);
}

/** On sale at Amazon in at least one edition. */
export function kdpLive(book: KdpBook): boolean {
  return Boolean(kdpKindleUrl(book) || kdpPaperbackUrl(book));
}

export const KDP_LIVE = KDP_BOOKS.filter(kdpLive);
export const KDP_FLAGSHIPS = KDP_BOOKS.filter((b) => b.shelf === "flagship");
export const KDP_COMING_SOON = KDP_BOOKS.filter((b) => b.shelf === "soon");
