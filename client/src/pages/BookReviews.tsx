/**
 * /books/reviews: theological reviews and the Amazon referral shelf.
 * The review text stays in book-reviews.json. This page only lists it.
 */
import { Link } from "wouter";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import PageHead from "@/components/art/PageHead";
import AmazonDisclosure from "@/components/storefront/AmazonDisclosure";
import { withAmazonTag } from "@shared/amazonAssociate";
import { SITE_URL, ogImageUrl } from "@/lib/site";
import { BOOK_REVIEW_SHELF, BOOK_REVIEWS } from "@/lib/bookReviews";
import "@/components/storefront/storefront.css";

export default function BookReviews() {
  return (
    <Layout>
      <SEOMeta
        title="Theological Book Reviews"
        description="Critical reviews by James C. Bell. Each book is stated at its strongest, then weighed."
        image={ogImageUrl("Theological Book Reviews", "LiveWell Publishing")}
        url={`${SITE_URL}${BOOK_REVIEW_SHELF.href}`}
      />

      <PageHead door="LiveWell Publishing" doorHref="/" title="Theological book reviews" line="James Bell" plate="books">
        <p className="pg-head__lede">A fair hearing, then a verdict. More reviews will join this shelf.</p>
      </PageHead>

      <section className="sf-sec" aria-label="The reviewed books">
        <div className="sf-wrap">
          <ul className="sf-grid sf-grid--flagship">
            {BOOK_REVIEWS.map((review) => {
              const amazon = review.amazonUrl ? withAmazonTag(review.amazonUrl) : null;
              return (
                <li key={review.slug}>
                  <article className="sf-card sf-card--flagship">
                    <p className="sf-kicker">{review.kicker}</p>
                    <h2 className="sf-title">
                      <Link href={review.href}>{review.title}</Link>
                    </h2>
                    <p className="sf-sub">
                      {review.author}. {review.publisher}, {review.year}.
                    </p>
                    <p className="sf-summary">{review.paragraphs[0]}</p>
                    <div className="sf-links">
                      <Link href={review.href} className="btn">
                        Read the review
                      </Link>
                      {amazon && (
                        <a className="btn btn--quiet" href={amazon} target="_blank" rel="noopener noreferrer">
                          Find it on Amazon
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      )}
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
          <div className="sf-links">
            <Link href="/books" className="btn--text">
              Books by James Bell
            </Link>
            <Link href="/study-guides" className="btn--text">
              Downloadable study guides and pastor resources
            </Link>
          </div>
          <AmazonDisclosure />
        </div>
      </section>
    </Layout>
  );
}
