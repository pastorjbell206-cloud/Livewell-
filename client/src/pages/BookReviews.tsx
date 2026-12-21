/**
 * /books/reviews: the shelf of books James Bell has reviewed. Each card
 * opens that book's review page. The list is client/src/data/book-reviews.json.
 */
import { Link } from "wouter";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import PageHead from "@/components/art/PageHead";
import { SITE_URL, ogImageUrl } from "@/lib/site";
import { BOOK_REVIEW_SHELF, BOOK_REVIEWS } from "@/lib/bookReviews";
import "@/components/bookshelf.css";

export default function BookReviews() {
  return (
    <Layout>
      <SEOMeta
        title="Books James Bell Has Reviewed"
        description="Critical reviews by James C. Bell. Each book is stated at its strongest, then weighed."
        image={ogImageUrl("Books James Bell Has Reviewed", "LiveWell")}
        url={`${SITE_URL}${BOOK_REVIEW_SHELF.href}`}
      />

      <PageHead
        door="About"
        doorHref="/about"
        title={BOOK_REVIEW_SHELF.title}
        line={BOOK_REVIEW_SHELF.line}
        plate="books"
      >
        <p className="pg-head__lede">
          Each review states the book at its strongest, then names where it parts from Scripture. The books James wrote are on the books page.
        </p>
      </PageHead>

      <section className="home-sec home-sec--warm" aria-label="The reviewed books">
        <div className="home-wrap">
          <ul className="bk-shelf">
            {BOOK_REVIEWS.map((r) => (
              <li key={r.slug}>
                <article className="ed-card bk-card">
                  <div className="bk-body">
                    <p className="eyebrow bk-kicker">{r.kicker}</p>
                    <h2 className="bk-title">
                      <Link href={r.href}>{r.title}</Link>
                    </h2>
                    <p className="bk-sub">
                      {r.author}. {r.publisher}, {r.year}.
                    </p>
                    <p className="bk-line">{r.paragraphs[0]}</p>
                    <p className="bk-more">
                      <Link href={r.href} className="btn--text">
                        Read the review
                      </Link>
                    </p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
          <p className="bk-note" style={{ marginTop: "var(--s-4)" }}>
            <Link href="/books" className="btn--text">
              The books James wrote
            </Link>
          </p>
        </div>
      </section>
    </Layout>
  );
}
