/**
 * KeepReadingBook — the essay-to-book card. An essay ends with the book that
 * carries its argument to full length, chosen from the essay's slug and
 * pillar/track so the match is topical. An ebook on sale comes first where one
 * takes the essay's subject up (lib/shelfItems.ts), then the three books on
 * the way (lib/bookShelf.ts); when none of them fits the essay, no
 * card renders, because a book that does not carry the argument is an ad.
 */
import { Link } from "wouter";
import { pillarForPost, resolveTrack } from "@/lib/taxonomy";
import { trackBookClick } from "@/lib/telemetry";
import { shelfBook, type ShelfBook } from "@/lib/bookShelf";
import { SHELF_ITEMS } from "@/lib/shelfItems";

interface PostLike {
  slug?: string | null;
  pillar?: string | null;
}

/** Essays an ebook on sale takes up at length, tried before the three books not out yet. */
const EBOOK_RULES: Array<{ keywords: string[]; folder: string }> = [
  { keywords: ["deconstruct", "exvangelical", "leaving-the-church", "why-people-leave"], folder: "deconstruction-of-faith" },
  { keywords: ["trust-the-bible", "reliab", "manuscript", "canon-of", "inerran"], folder: "the-reliability-of-scripture" },
  { keywords: ["parenting", "raising-", "fatherhood"], folder: "raising-believers" },
  { keywords: ["critical-race"], folder: "critical-race-theory-biblical" },
];

/** The ebook in the shape the card reads. */
function ebookCard(folder: string): ShelfBook | null {
  const b = SHELF_ITEMS.find((i) => i.folder === folder);
  if (!b?.page) return null;
  return { slug: folder, href: b.page, cover: b.cover.large ?? b.cover.src, thumb: b.cover.src, alt: b.cover.alt, title: b.title, sub: b.subtitle, kicker: "Ebook", blurb: b.line };
}

/** Slug-keyword rules: first match wins; most specific rules first. */
const SLUG_BOOK_RULES: Array<{ keywords: string[]; book: string }> = [
  { keywords: ["monster", "mirror", "blind-spot", "cultural-lens", "gets-the-bible-wrong", "every-generation"], book: "blind-spots" },
  { keywords: ["god-bless-america", "nationalis", "civil-religion", "patriot", "empire", "christendom"], book: "a-higher-allegiance" },
  {
    keywords: [
      "atheis", "skeptic", "unbelie", "apologetic", "resurrection", "god-exist", "god-actually-exist",
      "suffering", "miracle", "faith-and-science", "science-and-faith", "trust-the-bible", "reliability", "is-the-bible",
      "never-heard", "only-way", "is-hell", "about-hell",
    ],
    book: "why-believe",
  },
];

/** The shelf book that carries this essay's argument, or null when none does. */
export function bookFor(post: PostLike): ShelfBook | null {
  const slug = (post.slug ?? "").toLowerCase();
  if (slug) {
    for (const rule of EBOOK_RULES) {
      if (rule.keywords.some((k) => slug.includes(k))) return ebookCard(rule.folder);
    }
    for (const rule of SLUG_BOOK_RULES) {
      if (rule.keywords.some((k) => slug.includes(k))) return shelfBook(rule.book);
    }
  }

  const track = resolveTrack(post.pillar ?? null)?.slug;
  if (track === "politics" || track === "after-christendom") return shelfBook("a-higher-allegiance");
  if (track === "american-church" || track === "theology") return shelfBook("blind-spots");
  if (track === "doubt") return shelfBook("why-believe");
  if (track) return null;

  const id = pillarForPost(post)?.id;
  if (id === 1 || id === 2 || id === 4) return shelfBook("a-higher-allegiance");
  if (id === 3) return shelfBook("blind-spots");
  return null;
}

export function KeepReadingBook({
  post,
  quiet = false,
}: {
  post: PostLike;
  /**
   * Demote to a compact line. Set when the reader is mid reading path, where
   * the next essay in that path is the earned next step and the book would
   * otherwise compete with it.
   */
  quiet?: boolean;
}) {
  const book = bookFor(post);
  if (!book) return null;

  if (quiet) {
    return (
      <section style={{ background: "var(--bone)", padding: "var(--s-4)" }}>
        <div
          style={{
            maxWidth: "var(--w-content)",
            margin: "0 auto",
            display: "flex",
            gap: "16px",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <img
            src={book.thumb}
            alt=""
            width={44}
            height={66}
            style={{ width: "44px", height: "auto", borderRadius: "2px", flex: "0 0 auto" }}
          />
          <p
            style={{
              fontFamily: "var(--B)",
              fontSize: "15px",
              lineHeight: 1.6,
              color: "var(--ink-muted)",
              margin: 0,
            }}
          >
            The argument runs to full length in{" "}
            <Link
              href={book.href}
              onClick={() => trackBookClick(post.slug ?? "", book.slug)}
              style={{
                fontFamily: "var(--U)",
                fontWeight: 600,
                color: "var(--ink)",
                textDecoration: "none",
                borderBottom: "1px solid var(--mustard)",
              }}
            >
              {book.title}
            </Link>
            .
          </p>
        </div>
      </section>
    );
  }

  return (
    <section style={{ background: "var(--charcoal)", padding: "var(--s-6) var(--s-4)" }}>
      <div style={{ maxWidth: "var(--w-content)", margin: "0 auto", display: "flex", gap: "28px", alignItems: "center", flexWrap: "wrap" }}>
        <img
          src={book.thumb}
          alt={`${book.title} cover`}
          width={120}
          height={180}
          style={{ width: "110px", height: "auto", borderRadius: "3px", boxShadow: "0 12px 32px rgba(0,0,0,.5)", flex: "0 0 auto" }}
        />
        <div style={{ flex: "1 1 320px" }}>
          <div style={{ fontFamily: "var(--U)", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.18em", color: "var(--mustard)" }}>
            Keep reading · The book
          </div>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "clamp(26px, 3.4vw, 34px)", fontWeight: 400, color: "var(--charcoal-fg)", margin: "8px 0 4px", lineHeight: 1.1, letterSpacing: "-0.02em" }}>
            {book.title}
          </h2>
          <p style={{ fontFamily: "var(--F)", fontStyle: "italic", fontSize: "17px", color: "var(--charcoal-fg-muted)", margin: "0 0 12px" }}>
            {book.sub}
          </p>
          <p style={{ fontFamily: "var(--B)", fontSize: "15px", lineHeight: 1.6, color: "var(--charcoal-fg-muted)", margin: "0 0 18px", maxWidth: "54ch" }}>
            {book.blurb}
          </p>
          <Link href={book.href} onClick={() => trackBookClick(post.slug ?? "", book.slug)} style={{ display: "inline-block", fontFamily: "var(--U)", fontWeight: 600, fontSize: "14px", color: "var(--charcoal)", background: "var(--mustard)", padding: "13px 26px", borderRadius: "var(--radius-sm)", textDecoration: "none" }}>
            See the book
          </Link>
        </div>
      </div>
    </section>
  );
}
