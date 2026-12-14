/**
 * The three books on the shelf, Blind Spots first.
 *
 * Titles, subtitles and covers come from bookShelf.ts. The order is fixed so
 * Blind Spots leads; a book that joins or leaves the shelf fails the home
 * test until this list is updated. The price "Ebook, $6.99" is printed on
 * Blind Spots only when the store status says it is for sale.
 */
import { Link } from "wouter";
import EbookPriceNote from "@/components/EbookPriceNote";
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
                  {slug === "blind-spots" ? <EbookPriceNote slug="blind-spots" /> : null}
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="home-books__links">
          <Link href={lead.href} className="btn">
            Read Blind Spots
          </Link>
          <Link href="/books" className="btn--text">
            All books
          </Link>
        </p>
      </div>
    </section>
  );
}
