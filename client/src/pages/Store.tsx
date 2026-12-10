/**
 * /store: every book and booklet James sells, on one page (James,
 * 2026-12-09: "really focus on the books and the things that I sell ... make
 * it so they're easy to understand, easy to utilize"). Each card says what it
 * is, its price and what the buyer gets, with the one buy button
 * (components/store/BuyButton.tsx). The products are shared/store.ts; the
 * shelves are the site's own (lib/shelfItems.ts), so nothing is typed twice.
 *
 * The line under the title is LiveWell's purpose in James's own words
 * (2026-12-01): know what you believe, understand why, live it well.
 */
import { Link } from "wouter";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import PageHead from "@/components/art/PageHead";
import BookCard from "@/components/BookCard";
import SectionHead from "@/components/art/SectionHead";
import { BookMarked, HelpCircle } from "lucide-react";
import { SITE_URL, ogImageUrl } from "@/lib/site";
import { SHELF_GROUPS, SHELF_ITEMS } from "@/lib/shelfItems";
import { SUPPORT_PATH } from "@/lib/giving";
import "@/components/store/store.css";

const HELP = [
  { name: "What you get", line: "Each book comes as an EPUB, for an e-reader or a phone, and a PDF, for anything else. You get both." },
  { name: "How it works", line: "Pay on Stripe's secure checkout page. You come straight back here and download both files at once." },
  { name: "Lost your file?", line: "Keep the download page's address and open it again any time, or write through the Contact page." },
];

export default function Store() {
  return (
    <Layout>
      <SEOMeta
        title="Store: Books and Booklets by James Bell | LiveWell"
        description="Ebooks and booklets by James Bell. Each comes as an EPUB and a PDF, delivered instantly after checkout. Paperback of Love Your Country, Worship Your King coming soon."
        image={ogImageUrl("Books and Booklets by James Bell", "LiveWell")}
        url={`${SITE_URL}/store`}
      />

      <PageHead door="About" doorHref="/about" title="Books and booklets" line="Know what you believe, understand why, and learn to live it well." plate="books">
        <p className="pg-head__lede">
          Ebooks by James Bell. Each one is an EPUB and a PDF, ready to download the moment you pay.
        </p>
      </PageHead>

      <section className="home-sec home-sec--warm" aria-label="Books and booklets">
        <div className="home-wrap">
          {SHELF_GROUPS.map((g) => {
            const items = SHELF_ITEMS.filter((i) => i.group === g.id);
            if (!items.length) return null;
            return (
              <section key={g.id} className="store-group" aria-labelledby={`store-${g.id}`}>
                <SectionHead icon={BookMarked} label={`${items.length} ${items.length === 1 ? "title" : "titles"}`} title={g.label} id={`store-${g.id}`} />
                <ul className="bk-shelf">
                  {items.map((item, i) => (
                    <li key={item.id}>
                      <BookCard item={item} headingLevel={3} eager={g === SHELF_GROUPS[0] && i < 2} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </section>

      <section className="home-sec" aria-labelledby="store-help">
        <div className="home-wrap">
          <SectionHead icon={HelpCircle} label="Plain and simple" title="Buying here" id="store-help" />
          <ul className="store-help">
            {HELP.map((h) => (
              <li key={h.name}>
                <h3>{h.name}</h3>
                <p>{h.line}</p>
              </li>
            ))}
            <li>
              <h3>Give a gift</h3>
              <p>
                To support LiveWell beyond a book, give once or every month on the <Link href={SUPPORT_PATH}>giving page</Link>.
              </p>
            </li>
          </ul>
        </div>
      </section>
    </Layout>
  );
}
