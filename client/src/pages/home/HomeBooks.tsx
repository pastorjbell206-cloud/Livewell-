/**
 * The three books on the shelf, Blind Spots first.
 *
 * Titles, subtitles and covers come from bookShelf.ts. The order is fixed so
 * Blind Spots leads; a book that joins or leaves the shelf fails the home
 * test until this list is updated. No price, and no "newest" claim.
 */
import { Link } from "wouter";
import { shelfBook } from "@/lib/bookShelf";

/** Blind Spots leads. The other two follow. */
export const HOME_BOOK_ORDER = ["blind-spots", "a-higher-allegiance", "why-believe"] as const;

export default function HomeBooks() {
  const lead = shelfBook("blind-spots");
  return (
    <section className="home-sec home-sec--books" aria-labelledby="home-books-title">
      <div className="home-wrap">
        <p className="home-eyebrow">Books</p>
        <h2 id="home-books-title" className="home-h2">
          Books by James C. Bell
        </h2>
        <p className="home-p">{lead.sub}</p>
        <ul className="home-books">
          {HOME_BOOK_ORDER.map((slug) => {
            const book = shelfBook(slug);
            return (
              <li key={slug}>
                <Link href={book.href} className="home-book">
                  <img
                    className="home-book__cover"
                    src={book.thumb}
                    width={400}
                    height={640}
                    alt={book.alt}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="home-book__title">{book.title}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <ul className="home-guides">
          {[
            { href: "/studyguides/after-christendom", title: "After Christendom", cue: "5 sessions" },
            { href: "/studyguides/believe", title: "Believe", cue: "5 sessions" },
            { href: "/studyguides/anxiety", title: "Anxiety", cue: "5 sessions" },
          ].map((g) => (
            <li key={g.href}>
              <Link href={g.href} className="home-guide">
                <img src="/covers/kind-study-guide-400.webp" width="300" height="400" alt="" loading="lazy" decoding="async" />
                <span className="home-guide__k">Study guide</span>
                <span className="home-guide__t">{g.title}</span>
                <span className="home-guide__c">{g.cue}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="home-p">
          The full study-guide library is also one set. An individual copy is for one reader. A church license is for the whole congregation. Prices stay on the publishing pages.
        </p>
        <p className="home-books__links">
          <Link href={lead.href} className="btn">
            Read Blind Spots
          </Link>
          <Link href="/books" className="btn--text">
            All books
          </Link>
          <Link href="/studyguides" className="btn--text">
            All study guides
          </Link>
        </p>
      </div>
    </section>
  );
}
