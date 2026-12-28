/**
 * The four LiveWell Press books. One object each: status, Amazon URL, and
 * prices, plus the fields that stay empty until a listing exists. Nothing
 * here is rendered when it is null. Prices are never printed.
 *
 * Retired titles stay in data/book-names.json and in the redirects. They are
 * not printed.
 */
import { amazonProductUrl } from "@shared/amazonAssociate";
import { OWN_PRICES } from "@shared/storefrontCheckout";
import amazon from "@/data/amazon.json";
import { SITE_URL } from "@/lib/site";

export const PRESS_AUTHOR = "James C. Bell";
export const PRESS_PUBLISHER = "LiveWell Press";

/** Book-page bio. No family, no personal background, no church name. */
export const PRESS_BIO =
  "James C. Bell is a pastor and author who writes about how Christians read the Bible and live faithfully in their culture.";

export type PressStatus = "coming-soon" | "in-review" | "available";

export interface AmazonListing {
  status: string;
  kindleAsin: string;
  paperbackAsin: string;
}

/** A book's Amazon state, from data/amazon.json: the one place it is written. */
export function amazonListing(slug: string): AmazonListing {
  const books: Record<string, AmazonListing> = amazon.books;
  return books[slug] ?? { status: "none", kindleAsin: "", paperbackAsin: "" };
}

export interface PressBook {
  /** Ebook folder under client/public/ebook/. A rename does not change it. */
  folder: string;
  slug: string;
  title: string;
  subtitle: string;
  /** The name in Book JSON-LD and in cover alt text. */
  fullTitle: string;
  description: string;
  /** Search title passed to SEOMeta. The component appends " | LiveWell" when it fits. */
  seoTitle: string;
  status: PressStatus;
  amazonUrl: string | null;
  kindleUrl: string | null;
  paperbackUrl: string | null;
  prices: { kindle: number | null; paperback: number | null };
  isbn: string | null;
  pageCount: number | null;
  releaseDate: string | null;
  /** True only when a study-guide PDF is approved and the welcome email is live. */
  guideReady: boolean;
  genre?: string[];
  cover400: string;
  cover800: string;
  coverJpg: string;
  ogImage: string;
  alt: string;
}

function book(
  folder: string,
  slug: string,
  title: string,
  subtitle: string,
  fullTitle: string,
  description: string,
  seoTitle: string,
  genre?: string[],
): PressBook {
  const base = `/covers/press/${slug}`;
  const listing = amazonListing(slug);
  const live = listing.status === "live";
  const kindleUrl = live ? amazonProductUrl(listing.kindleAsin) : null;
  const paperbackUrl = live ? amazonProductUrl(listing.paperbackAsin) : null;
  const amazonUrl = paperbackUrl ?? kindleUrl;
  return {
    folder,
    slug,
    title,
    subtitle,
    fullTitle,
    description,
    seoTitle,
    status: amazonUrl ? "available" : listing.status === "in-review" ? "in-review" : "coming-soon",
    amazonUrl,
    kindleUrl,
    paperbackUrl,
    prices: { kindle: null, paperback: null },
    isbn: null,
    pageCount: null,
    releaseDate: null,
    guideReady: false,
    ...(genre ? { genre } : {}),
    cover400: `${base}-400.webp`,
    cover800: `${base}-800.webp`,
    coverJpg: `${base}-1200.jpg`,
    ogImage: `${base}-og.jpg`,
    alt: `Cover of ${fullTitle}, by ${PRESS_AUTHOR}`,
  };
}

export const PRESS_BOOKS = {
  // The subtitle is the one on the cover. It has no ebook folder yet.
  "the-end-of-christian-america": book(
    "the-end-of-christian-america",
    "the-end-of-christian-america",
    "The End of Christian America",
    "What Comes Next for the Church",
    "The End of Christian America: What Comes Next for the Church",
    "How Christian America was built, why it is ending, and what faithfulness looks like when the culture no longer helps. A book by James C. Bell, from LiveWell Press.",
    "The End of Christian America: What Comes Next for the Church",
  ),
  "blind-spots": book(
    "the-monster-in-the-mirror",
    "blind-spots",
    "Blind Spots",
    "How Christians Misread the Bible and How to See Clearly",
    "Blind Spots: How Christians Misread the Bible and How to See Clearly",
    "Why sincere Christians in every generation misread the Bible, and how to read it with humility. A book by James C. Bell, from LiveWell Press.",
    "Blind Spots: How Christians Misread the Bible",
    ["Biblical interpretation", "Christian living"],
  ),
  "why-believe": book(
    "believe",
    "why-believe",
    "Why Believe?",
    "Honest Answers to the Hard Questions About God",
    "Why Believe? Honest Answers to the Hard Questions About God",
    "Rational answers to the hardest questions skeptics ask about God, the Bible, the resurrection, suffering, and hell. A book by James C. Bell, from LiveWell Press.",
    "Why Believe? Honest Answers to the Hard Questions About God",
  ),
  "a-higher-allegiance": book(
    "when-god-bless-america",
    "a-higher-allegiance",
    "A Higher Allegiance",
    "Reclaiming Jesus from Political Idolatry",
    "A Higher Allegiance: Reclaiming Jesus from Political Idolatry",
    "A pastor's critique of political idolatry in the American church, drawn from Scripture, from church history, and from inside the sanctuary. A book by James C. Bell, from LiveWell Press.",
    "A Higher Allegiance: Reclaiming Jesus from Political Idolatry",
  ),
} as const satisfies Record<string, PressBook>;

export type PressSlug = keyof typeof PRESS_BOOKS;

const BY_FOLDER = new Map(Object.values(PRESS_BOOKS).map((b) => [b.folder, b]));

export function pressBook(slug: string): PressBook | undefined {
  return PRESS_BOOKS[slug as PressSlug];
}

/** The v4 cover for an ebook folder, when this book has one. */
export function pressCoverForFolder(folder: string): PressBook | undefined {
  return BY_FOLDER.get(folder);
}

/** True when the listing can show an Amazon button. Prices are still not printed. */
export function pressListingLive(book: PressBook): boolean {
  return book.status === "available" && Boolean(book.amazonUrl);
}

/**
 * Book JSON-LD. Keys whose values are null are omitted. No rating, no
 * review, no placeholder. The ebook price is given when the site sells it.
 */
export function pressBookSchema(book: PressBook): Record<string, unknown> {
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Book",
    "@id": `${SITE_URL}/books/${book.slug}#book`,
    name: book.fullTitle,
    alternativeName: book.title,
    description: book.description,
    url: `${SITE_URL}/books/${book.slug}`,
    image: `${SITE_URL}${book.cover800}`,
    inLanguage: "en-US",
    author: {
      "@type": "Person",
      "@id": `${SITE_URL}/about#james-bell`,
      name: PRESS_AUTHOR,
      url: `${SITE_URL}/about`,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: PRESS_PUBLISHER,
      url: SITE_URL,
    },
  };
  const cents = OWN_PRICES[book.slug]?.cents;
  if (cents) {
    schema.offers = {
      "@type": "Offer",
      url: `${SITE_URL}/books/${book.slug}`,
      price: (cents / 100).toFixed(2),
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    };
  }
  if (book.genre?.length) schema.genre = book.genre;
  if (book.isbn) schema.isbn = book.isbn;
  if (book.releaseDate) schema.datePublished = book.releaseDate;
  if (book.pageCount != null) schema.numberOfPages = book.pageCount;
  if (book.amazonUrl) schema.sameAs = book.amazonUrl;
  return schema;
}
