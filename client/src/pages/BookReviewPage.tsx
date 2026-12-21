/**
 * /books/reviews/:slug: one critical review. The review text is the approved
 * copy in book-reviews.json, word for word, in the reading face.
 */
import { Link, useRoute } from "wouter";
import Layout from "@/components/Layout";
import ReadingProgressBar from "@/components/ReadingProgressBar";
import { SEOMeta } from "@/components/SEOMeta";
import PageHead from "@/components/art/PageHead";
import { SITE_URL, ogImageUrl } from "@/lib/site";
import {
  BOOK_REVIEW_ESV_NOTICE,
  BOOK_REVIEW_SHELF,
  BOOK_REVIEWS,
  bookReview,
  reviewText,
} from "@/lib/bookReviews";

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

      <ReadingProgressBar />
      <section className="home-sec qa-page">
        <div className="qa-page__wrap">
          <article className="qa-page__answer">
            <h2 className="sr-only">The review</h2>
            <p className="qa-byline">James C. Bell</p>
            {review.paragraphs.map((p, n) => (
              <p key={n}>{p}</p>
            ))}
            <p className="bk-note">{BOOK_REVIEW_ESV_NOTICE}</p>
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

          <section className="keep-cards" aria-label="Keep reading">
            <h2>Keep reading</h2>
            <ul>
              {BOOK_REVIEWS.filter((r) => r.slug !== review.slug).slice(0, 3).map((r) => (
                <li key={r.slug}>
                  <Link href={r.href}>
                    <span className="keep-cards__k">Review</span>
                    <span className="keep-cards__t">{r.title}</span>
                    <span className="keep-cards__l">{r.author}, {r.year}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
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
