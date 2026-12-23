/**
 * /books/reviews/:slug: one critical review. The review text is the approved
 * copy in book-reviews.json, word for word, in the reading face.
 */
import { Link, useRoute } from "wouter";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import PageHead from "@/components/art/PageHead";
import { SITE_URL, ogImageUrl } from "@/lib/site";
import { withAmazonTag } from "@shared/amazonAssociate";
import AmazonDisclosure from "@/components/storefront/AmazonDisclosure";
import {
  BOOK_REVIEW_ESV_NOTICE,
  BOOK_REVIEW_SHELF,
  BOOK_REVIEWS,
  bookReview,
  reviewText,
} from "@/lib/bookReviews";
import "@/components/storefront/storefront.css";

export default function BookReviewPage() {
  const [, params] = useRoute("/books/reviews/:slug");
  const review = bookReview(params?.slug ?? "");

  if (!review) {
    return (
      <Layout>
        <SEOMeta
          title="Review not found"
          description="That review is not here. Every reviewed book is listed on one page."
          url={`${SITE_URL}${BOOK_REVIEW_SHELF.href}`}
          noindex
        />
        <PageHead
          door="About"
          doorHref="/about"
          title="That review is not here."
          line="Every reviewed book is listed on one page."
          action={
            <Link href={BOOK_REVIEW_SHELF.href} className="btn">
              All the reviews
            </Link>
          }
        />
      </Layout>
    );
  }

  const i = BOOK_REVIEWS.findIndex((r) => r.slug === review.slug);
  const prev = BOOK_REVIEWS[i - 1];
  const next = BOOK_REVIEWS[i + 1];
  const url = `${SITE_URL}${review.href}`;

  return (
    <Layout>
      <SEOMeta
        title={review.seoTitle}
        description={review.seoDescription}
        image={ogImageUrl(review.title, "LiveWell")}
        url={url}
        type="article"
        structuredData={[
          {
            "@context": "https://schema.org",
            "@type": "Review",
            name: review.seoTitle,
            reviewBody: reviewText(review),
            url,
            author: { "@type": "Person", name: "James C. Bell" },
            itemReviewed: {
              "@type": "Book",
              name: review.title,
              author: { "@type": "Person", name: review.author },
              publisher: { "@type": "Organization", name: review.publisher },
              datePublished: String(review.year),
              isbn: review.isbn,
            },
          },
        ]}
      />

      <PageHead
        door={BOOK_REVIEW_SHELF.title}
        doorHref={BOOK_REVIEW_SHELF.href}
        title={review.title}
        line={`${review.author}. ${review.publisher}, ${review.year}.`}
        plate="books"
        width="var(--w-default)"
      />

      <section className="home-sec qa-page">
        <div className="qa-page__wrap">
          <article className="qa-page__answer">
            <h2 className="sr-only">The review</h2>
            {review.paragraphs.map((p, n) => (
              <p key={n}>{p}</p>
            ))}
            <p className="bk-note">{BOOK_REVIEW_ESV_NOTICE}</p>
            {review.amazonUrl && (
              <p>
                <a href={withAmazonTag(review.amazonUrl)} target="_blank" rel="noopener noreferrer">
                  Find {review.title} on Amazon
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            )}
            <AmazonDisclosure />
          </article>

          <nav className="qa-turn" aria-label="Previous and next review">
            {prev ? (
              <Link href={prev.href}>
                <small>Previous</small>
                <span>{prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={next.href} className="qa-turn__next">
                <small>Next</small>
                <span>{next.title}</span>
              </Link>
            )}
          </nav>

          <div className="qa-page__foot">
            <Link href={BOOK_REVIEW_SHELF.href} className="btn btn--quiet">
              All the reviews
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
