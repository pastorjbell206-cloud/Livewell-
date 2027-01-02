/**
 * The books on the front page. Once a book is live on Amazon
 * (data/amazon.json) it leads, with a button for each edition; the rest of the
 * shelf follows. Until then it is the three covers, Blind Spots first.
 *
 * Titles, subtitles and covers come from bookShelf.ts and kdpBooks.ts. No price.
 */
import { Link } from "wouter";
import { AMAZON_ASSOCIATE_DISCLOSURE } from "@shared/amazonAssociate";
import AmazonButtons from "@/components/storefront/AmazonButtons";
import { shelfBook } from "@/lib/bookShelf";
import { KDP_LIVE, kdpKindleUrl, kdpPaperbackUrl, type KdpBook } from "@/lib/kdpBooks";

/** Blind Spots leads. The other two follow. */
export const HOME_BOOK_ORDER = ["blind-spots", "a-higher-allegiance", "why-believe"] as const;

function Cover({ src, alt }: { src: string; alt: string }) {
  return (
    <span className="home-book__stand">
      <img
        className="home-book__cover"
        src={src}
        srcSet={`${src} 400w, ${src.replace("-400.", "-800.")} 800w`}
        sizes="(max-width: 760px) 30vw, 260px"
        width={400}
        height={640}
        alt={alt}
        loading="lazy"
        decoding="async"
      />
    </span>
  );
}

export default function HomeBooks({ live = KDP_LIVE }: { live?: KdpBook[] }) {
  const out = live.length > 0;
  return (
    <section className="home-sec home-sec--books" aria-labelledby="home-books-title">
      <div className="home-wrap">
        <p className="home-eyebrow">{out ? "Out now" : "Books"}</p>
        <h2 id="home-books-title" className="home-h2">
          Books by James C. Bell
        </h2>
        <p className="home-p">
          {out
            ? "In print and on Kindle at Amazon, with more ebooks to read here today."
            : "Three books coming to Amazon, and ebooks you can read today."}
        </p>
        {out ? (
          <>
            <ul className="home-out">
              {live.map((book) => (
                <li key={book.slug}>
                  <Link href={book.href ?? "/books"} className="home-book">
                    <Cover src={book.cover ?? ""} alt={book.alt} />
                  </Link>
                  <div className="home-out__text">
                    <h3 className="home-book__title">
                      <Link href={book.href ?? "/books"}>{book.title}</Link>
                    </h3>
                    <p className="home-out__sub">{book.subtitle}</p>
                    <AmazonButtons
                      slug={book.slug}
                      title={book.title}
                      paperbackUrl={kdpPaperbackUrl(book)}
                      kindleUrl={kdpKindleUrl(book)}
                    />
                  </div>
                </li>
              ))}
            </ul>
            <p className="home-out__note">{AMAZON_ASSOCIATE_DISCLOSURE}</p>
          </>
        ) : (
          <ul className="home-books">
            {HOME_BOOK_ORDER.map((slug) => {
              const book = shelfBook(slug);
              return (
                <li key={slug}>
                  <Link href={book.href} className="home-book">
                    <Cover src={book.thumb} alt={book.alt} />
                    <span className="home-book__title">{book.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        <p className="home-books__links">
          <Link href="/books" className={out ? "btn--text" : "btn"}>
            {out ? "All the books and ebooks" : "Ebooks you can read today"}
          </Link>
          {out ? null : (
            <Link href={shelfBook("blind-spots").href} className="btn--text">
              About Blind Spots
            </Link>
          )}
        </p>
      </div>
    </section>
  );
}
