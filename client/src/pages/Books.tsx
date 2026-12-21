/**
 * /books: James's KDP shelf. None of the editions are live on Amazon yet.
 * Flagship titles keep Kindle and paperback slots that stay dark until an
 * ASIN is set in client/src/lib/kdpBooks.ts.
 */
import { Link } from "wouter";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import PageHead from "@/components/art/PageHead";
import AmazonDisclosure from "@/components/storefront/AmazonDisclosure";
import AmazonSlots from "@/components/storefront/AmazonSlots";
import { SITE_URL, ogImageUrl } from "@/lib/site";
import { KDP_BOOKS, KDP_COMING_SOON, KDP_FLAGSHIPS, type KdpBook } from "@/lib/kdpBooks";
import "@/components/storefront/storefront.css";

function Cover({ book }: { book: KdpBook }) {
  if (book.cover) {
    return <img className="sf-cover" src={book.cover} alt={book.alt} width={400} height={640} />;
  }
  return (
    <div className="sf-plate" aria-hidden="true">
      <span>LiveWell</span>
      <strong>{book.title}</strong>
    </div>
  );
}

export default function Books() {
  return (
    <Layout>
      <SEOMeta
        title="Books by James Bell | LiveWell Publishing"
        description="The End of Christian America and A Higher Allegiance, with Kindle and paperback ready for Amazon. Blind Spots and Why Believe? are coming soon."
        image={ogImageUrl("Books by James Bell", "LiveWell Publishing")}
        url={`${SITE_URL}/books`}
      />

      <PageHead door="LiveWell Publishing" doorHref="/" title="Books" line="James Bell" plate="books">
        <p className="pg-head__lede">Four books. None of them are on Amazon yet.</p>
      </PageHead>

      <section className="sf-sec" aria-label="The books">
        <div className="sf-wrap">
          <p className="sf-kicker">Flagship</p>
          <h2 className="sf-h2">Start here</h2>
          <ul className="sf-grid sf-grid--flagship">
            {KDP_FLAGSHIPS.map((book) => (
              <li key={book.slug}>
                <article className="sf-card sf-card--flagship">
                  <Cover book={book} />
                  <h3 className="sf-title">{book.href ? <Link href={book.href}>{book.title}</Link> : book.title}</h3>
                  <p className="sf-sub">{book.subtitle}</p>
                  <p className="sf-summary">{book.blurb}</p>
                  <p className="sf-meta">James Bell. LiveWell Publishing.</p>
                  <AmazonSlots book={book} />
                </article>
              </li>
            ))}
          </ul>

          <p className="sf-kicker">Not for sale yet</p>
          <h2 className="sf-h2">Coming soon</h2>
          <ul className="sf-grid">
            {KDP_COMING_SOON.map((book) => (
              <li key={book.slug}>
                <article className="sf-card">
                  {book.cover ? <Cover book={book} /> : null}
                  <h3 className="sf-title">{book.href ? <Link href={book.href}>{book.title}</Link> : book.title}</h3>
                  <p className="sf-sub">{book.subtitle}</p>
                  <p className="sf-summary">{book.blurb}</p>
                  <p className="sf-status">Coming soon. Unavailable to purchase.</p>
                </article>
              </li>
            ))}
          </ul>

          <p className="sf-lead" style={{ marginTop: "var(--s-4)" }}>
            Kindle and paperback buttons turn on when an ASIN is set. Until then they are not links.
          </p>
          <div className="sf-links">
            <Link href="/study-guides" className="btn--text">
              Downloadable study guides and pastor resources
            </Link>
            <Link href="/books/reviews" className="btn--text">
              Theological book reviews
            </Link>
          </div>
          <AmazonDisclosure />
          <p className="sf-meta" hidden>
            {KDP_BOOKS.length} books on the shelf.
          </p>
        </div>
      </section>
    </Layout>
  );
}
