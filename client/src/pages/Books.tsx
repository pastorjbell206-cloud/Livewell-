/**
 * The books — all three of them.
 *
 * This page used to stack twenty-two promotional bands for a catalog of
 * AI-assisted titles. James reduced the shelf to the books he wrote by hand,
 * and the page now does what a three-book shelf should: present each book
 * with room to breathe and send the reader to its own page. The retired
 * drafts are archived in the repo (content/archive/) for his rewrite work;
 * as a book becomes his, it can return.
 */
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import PageHead from "@/components/art/PageHead";
import { SITE_URL, ogImageUrl } from "@/lib/site";
import { BOOK_SHELF } from "@/lib/bookShelf";
import { PRESS_AUTHOR, PRESS_PUBLISHER } from "@/lib/pressBooks";
import { ebookPriceLabel } from "@shared/ebookCatalog";
import { useProductForSale } from "@/lib/ebookStore";
import { SHELF_ITEMS } from "@/lib/shelfItems";
import SupportNote from "@/components/SupportNote";
import { Link } from "wouter";

const BOOKS = BOOK_SHELF;

function BookStatus({ slug }: { slug: string }) {
  const sale = useProductForSale(slug);
  if (sale) return <p className="bk-meta">{ebookPriceLabel(sale.priceCents)}</p>;
  return <p className="bk-meta">Coming soon. {PRESS_AUTHOR}.</p>;
}

export default function Books() {
  return (
    <Layout>
      <SEOMeta
        title="Books by James C. Bell | LiveWell"
        description="Three books by James C. Bell, from LiveWell Press: Blind Spots, Why Believe?, and A Higher Allegiance. Coming soon."
        image={ogImageUrl("Books by James C. Bell", "LiveWell")}
        url={`${SITE_URL}/books`}
      />

      <PageHead door="About" doorHref="/about" title="Books by James C. Bell" line="I wrote all three of these myself." plate="books">
        <p className="pg-head__lede">
          I write about the church and the country, about reading the Bible without
          flattering ourselves, and about whether any of this holds up under honest
          questions. {PRESS_PUBLISHER}. Coming soon.
        </p>
      </PageHead>

      <section className="home-sec home-sec--warm" aria-label="The books">
        <div className="home-wrap">
          <ul className="bk-shelf bk-shelf--three">
            {BOOKS.map((b) => (
              <li key={b.slug}>
                <article className="ed-card bk-card">
                  <Link href={b.href} className="bk-cover-link">
                    <img className="bk-cover" src={b.thumb} alt={b.alt} width={400} height={640} />
                  </Link>
                  <div className="bk-body">
                    <p className="eyebrow bk-kicker">{b.kicker}</p>
                    <h2 className="bk-title">
                      <Link href={b.href}>{b.title}</Link>
                    </h2>
                    <p className="bk-sub">{b.sub}</p>
                    <p className="bk-line">{b.blurb}</p>
                    <BookStatus slug={b.slug} />
                    <p className="bk-more">
                      <Link href={b.href} className="btn--text">See what is in the book</Link>
                    </p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
          <SupportNote>
            <Link href="/downloads#ebooks" className="btn--text">
              All {SHELF_ITEMS.length} books and booklets
            </Link>
          </SupportNote>
        </div>
      </section>

      {/* WHERE THE REST WENT — honest, brief, prose */}
      <section style={{ background: "var(--charcoal)", color: "var(--charcoal-fg)", padding: "var(--s-6) var(--gutter)" }}>
        <div style={{ maxWidth: "var(--w-content)", margin: "0 auto" }}>
          <h2
            style={{
              fontFamily: "var(--F)",
              fontSize: "clamp(24px, 3.2vw, 32px)",
              fontWeight: 400,
              letterSpacing: "-0.015em",
              marginBottom: "14px",
            }}
          >
            Looking for a book that used to be here?
          </h2>
          <p style={{ fontFamily: "var(--B)", fontSize: "16px", lineHeight: 1.75, color: "rgba(245,240,230,0.78)", maxWidth: "62ch", marginBottom: "20px" }}>
            I took the rest of the shelf down to rewrite it in my own hand, one book at
            a time. When a book is finished, it comes back.
          </p>
          <div style={{ display: "flex", gap: "18px", flexWrap: "wrap" }}>
            <Link
              href="/writing"
              style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", fontFamily: "var(--U)", fontSize: "14px", fontWeight: 600, color: "var(--charcoal-fg)", textDecoration: "underline", textDecorationColor: "var(--mustard)", textDecorationThickness: "1px", textUnderlineOffset: "6px" }}
            >
              Read the essays
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
