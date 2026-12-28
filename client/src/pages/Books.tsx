/**
 * /books: what a reader can buy today comes first (James, 2026-12-28: "make
 * sure that it's easy for people to get to the books"), for every reader and
 * then for church leaders; after them James's KDP shelf, none of it live yet.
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
import { REFUND_HREF, REFUND_LINE } from "@/lib/refunds";
import { KDP_BOOKS, KDP_COMING_SOON, KDP_FLAGSHIPS, type KdpBook } from "@/lib/kdpBooks";
import { SHELF_ITEMS } from "@/lib/shelfItems";
import { booksShelfOffer } from "@/lib/booksShelfPricing";
import { CheckoutButtons, StagedCheckoutDialog, useStagedCheckout } from "@/components/storefront/StagedCheckout";
import "@/components/storefront/storefront.css";

/** The ebooks for sale, in the groups the shelf already has. */
const EBOOK_SHELVES = [
  { group: "james", id: "new-books", title: "New books", line: "On faith and politics, on how Christians misread the Bible, and on whether there are good reasons to believe." },
  { group: "questions", id: "hard-questions", title: "Hard questions", line: "For any reader with a question the church tends to avoid, and for parents." },
  { group: "leaders", id: "church-leaders", title: "For church leaders", line: "Short books for elders, deacons and pastors. Some can be bought with a license to share across your church." },
] as const;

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
  const checkout = useStagedCheckout();
  return (
    <Layout>
      <SEOMeta
        title="Books by James Bell | LiveWell Publishing"
        description="Ebooks by James Bell you can buy and read today, on hard questions, parenting and leading a church, and new books on faith, politics and the Bible."
        image={ogImageUrl("Books by James Bell", "LiveWell Publishing")}
        url={`${SITE_URL}/books`}
      />

      <PageHead door="LiveWell Publishing" doorHref="/" title="Books" line="James Bell" plate="books">
        <p className="pg-head__lede">
          {SHELF_ITEMS.length} ebooks you can buy and read today, and {KDP_BOOKS.length} books on their way to Amazon in print and on Kindle.
        </p>
      </PageHead>

      <section className="sf-sec" aria-label="The books">
        <div className="sf-wrap">
          <nav className="sf-jump" aria-label="On this page">
            {EBOOK_SHELVES.map((s) => (
              <a key={s.group} href={`#${s.id}`}>{s.title}</a>
            ))}
            <a href="#coming">Coming to Amazon</a>
          </nav>
          <p className="sf-lead sf-lead--terms">
            Every ebook is a PDF you download as soon as you pay. {REFUND_LINE} <Link href={REFUND_HREF}>Refund policy</Link>
          </p>
          {EBOOK_SHELVES.map((s) => (
            <div key={s.group} className="sf-shelfpart">
              <p className="sf-kicker" id={s.id}>Read today</p>
              <h2 className="sf-h2">{s.title}</h2>
              <p className="sf-lead">{s.line}</p>
              <ul className="sf-grid sf-grid--ebooks">
                {SHELF_ITEMS.filter((item) => item.group === s.group).map((item) => {
                  const paid = booksShelfOffer(item.folder);
                  if (!paid) return null;
                  const own = item.page?.startsWith("/books/") ? item.page : undefined;
                  return (
                    <li key={item.folder}>
                      <article className="sf-card sf-card--ebook">
                        <img className="sf-cover" src={item.cover.src} alt={item.cover.alt} width={400} height={600} loading="lazy" />
                        <h3 className="sf-title">{item.page ? <Link href={item.page}>{item.title}</Link> : item.title}</h3>
                        <p className="sf-sub">{item.subtitle.replace(/\s+—\s+/g, ". ")}</p>
                        <p className="sf-summary">{item.line}</p>
                        <p className="sf-badge">{s.group === "james" ? "Ebook" : "Ebook only"}{item.pages ? `, ${item.pages} pages` : ""}</p>
                        <CheckoutButtons
                          individual={paid.individual}
                          church={paid.church}
                          onBuy={(tier) =>
                            checkout.buy({ slug: paid.slug, title: item.title, tier, individual: paid.individual, church: paid.church })
                          }
                        />
                        {own ? <Link href={own} className="sf-more">What is in it</Link> : null}
                      </article>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          <p className="sf-kicker" id="coming">Coming to Amazon</p>
          <h2 className="sf-h2">The next four books</h2>
          <p className="sf-lead">In print and on Kindle. Three of them can be read today as PDF ebooks, above.</p>
          <ul className="sf-grid sf-grid--flagship">
            {KDP_FLAGSHIPS.map((book) => (
              <li key={book.slug}>
                <article className="sf-card sf-card--flagship">
                  <Cover book={book} />
                  <h3 className="sf-title">{book.href ? <Link href={book.href}>{book.title}</Link> : book.title}</h3>
                  <p className="sf-sub">{book.subtitle}</p>
                  <p className="sf-summary">{book.blurb}</p>
                  <p className="sf-meta">James Bell. LiveWell Publishing. {book.paperbackAsin ? "In print." : "Coming in print."}</p>
                  <AmazonSlots book={book} />
                </article>
              </li>
            ))}
          </ul>

          <ul className="sf-grid">
            {KDP_COMING_SOON.map((book) => (
              <li key={book.slug}>
                <article className="sf-card">
                  {book.cover ? <Cover book={book} /> : null}
                  <h3 className="sf-title">{book.href ? <Link href={book.href}>{book.title}</Link> : book.title}</h3>
                  <p className="sf-sub">{book.subtitle}</p>
                  <p className="sf-summary">{book.blurb}</p>
                  <p className="sf-status">Paperback and Kindle coming soon.</p>
                </article>
              </li>
            ))}
          </ul>

          <StagedCheckoutDialog target={checkout.target} onClose={checkout.close} />

          <div className="sf-links">
            <Link href="/studyguides" className="btn--text">
              Downloadable study guides and pastor resources
            </Link>
            <Link href="/books/reviews" className="btn--text">
              Theological book reviews
            </Link>
          </div>
          <AmazonDisclosure />
        </div>
      </section>
    </Layout>
  );
}
