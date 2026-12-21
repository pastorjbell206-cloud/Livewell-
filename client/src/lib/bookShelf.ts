/**
 * The books on the /books shelf: the three James wrote by hand.
 *
 * One list for every surface that points a reader at a book (the /books page,
 * the home page, the /answers ladder, the end-of-essay card), so none of them
 * can send a reader to a title that has left the shelf. When a book returns
 * from the archive (content/archive/), add it here and it appears everywhere.
 */
import { PRESS_BOOKS } from "@/lib/pressBooks";

export interface ShelfBook {
  slug: string;
  href: string;
  /** Large cover, 800 by 1280 (client/public/covers/press/, the v4 front). */
  cover: string;
  /** Small cover, 400 by 640, for cards and rows. */
  thumb: string;
  /** What the picture is, naming the title. */
  alt: string;
  title: string;
  /** The book's subtitle, as printed on its own page. */
  sub: string;
  kicker: string;
  blurb: string;
}

const spots = PRESS_BOOKS["blind-spots"];
const allegiance = PRESS_BOOKS["a-higher-allegiance"];
const believe = PRESS_BOOKS["why-believe"];

export const BOOK_SHELF: ShelfBook[] = [
  {
    slug: "a-higher-allegiance",
    href: "/books/a-higher-allegiance",
    cover: allegiance.cover800,
    thumb: allegiance.cover400,
    alt: allegiance.alt,
    title: "A Higher Allegiance",
    sub: "Reclaiming Jesus from Political Idolatry",
    kicker: "Politics and the church",
    blurb:
      "American Christianity is not mainly being persecuted. It is being seduced. This book traces how patriotism becomes a practical savior, how fear rewrites doctrine, and how the cross confronts every attempt to make Jesus the mascot of a party.",
  },
  {
    slug: "blind-spots",
    href: "/books/blind-spots",
    cover: spots.cover800,
    thumb: spots.cover400,
    alt: spots.alt,
    title: "Blind Spots",
    sub: "How Christians Misread the Bible and How to See Clearly",
    kicker: "Reading the Bible honestly",
    blurb:
      "The slaveholder kept a Bible on his desk. The German Christian sang in church. The Pharisee knew the Law by heart. Blind Spots asks the harder question: what will our grandchildren say we missed?",
  },
  {
    slug: "why-believe",
    href: "/books/why-believe",
    cover: believe.cover800,
    thumb: believe.cover400,
    alt: believe.alt,
    title: "Why Believe?",
    sub: "Honest Answers to the Hard Questions About God",
    kicker: "For skeptics",
    blurb:
      "Twelve questions, from why there is something rather than nothing to what God actually wants from you. Each objection is stated the way the people who hold it would state it, and then answered from evidence and Scripture.",
  },
];

const BY_SLUG = new Map(BOOK_SHELF.map((b) => [b.slug, b] as const));

/** A shelf book by slug. Throws on an unknown slug so a typo fails a test, not a reader. */
export function shelfBook(slug: string): ShelfBook {
  const book = BY_SLUG.get(slug);
  if (!book) throw new Error(`"${slug}" is not on the /books shelf`);
  return book;
}

/** True when a link points at a book that is on the /books shelf. */
export function isShelfBookHref(href: string): boolean {
  return BOOK_SHELF.some((b) => b.href === href);
}
