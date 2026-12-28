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
        <p className="home-p">Three books coming to Amazon, and ebooks you can read today.</p>
        <ul className="home-books">
          {HOME_BOOK_ORDER.map((slug) => {
            const book = shelfBook(slug);
            return (
              <li key={slug}>
                <Link href={book.href} className="home-book">
                  <span className="home-book__stand">
                  <img
                    className="home-book__cover"
                    src={book.thumb}
                    srcSet={`${book.thumb} 400w, ${book.cover} 800w`}
                    sizes="(max-width: 760px) 30vw, 260px"
                    width={400}
                    height={640}
                    alt={book.alt}
                    loading="lazy"
                    decoding="async"
                  />
                  </span>
                  <span className="home-book__title">{book.title}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="home-books__links">
          <Link href="/books" className="btn">
            Ebooks you can read today
          </Link>
          <Link href={lead.href} className="btn--text">
            About Blind Spots
          </Link>
        </p>
      </div>
    </section>
  );
}
