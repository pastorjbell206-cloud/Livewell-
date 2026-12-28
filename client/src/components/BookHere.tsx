/**
 * One ebook that takes the page's own question up at length: a cover, a line
 * and its price, linking to the book's page. Which page offers which book is
 * data (data/book-offers.json), a judgment made page by page: only where the
 * book is truly about the question, and never on a care page or one that
 * sends a reader to Find Help.
 */
import { Link } from "wouter";
import OFFERS from "@/data/book-offers.json";
import { booksShelfOffer } from "@/lib/booksShelfPricing";
import { SHELF_ITEMS } from "@/lib/shelfItems";
import { usd } from "@/lib/storefrontCatalog";
import "@/components/storefront/storefront.css";

export default function BookHere({ path }: { path: string }) {
  const folder = Object.entries(OFFERS.offers).find(([, pages]) => pages.includes(path))?.[0];
  const book = folder ? SHELF_ITEMS.find((i) => i.folder === folder) : undefined;
  const offer = folder ? booksShelfOffer(folder) : null;
  if (!book?.page || !offer) return null;
  return (
    <Link href={book.page} className="book-here">
      <img src={book.cover.src} alt="" width={400} height={600} loading="lazy" />
      <span>
        <strong>{book.title}</strong>
        <span>James's ebook on this question. {book.pages} pages, {usd(offer.individual)}.</span>
      </span>
    </Link>
  );
}
