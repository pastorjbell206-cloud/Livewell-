/**
 * The buy button, for every book and booklet in the store (shared/store.ts,
 * James, 2026-12-09: "Paid: buy, then download"). Anything else that is an
 * ebook-shaped download keeps the two buttons below.
 *
 * The two buttons every ebook got before the store. The PDF is the main button; the EPUB,
 * where the book has one, sits beside it as the quiet one. Plain links to the
 * static files: no email asked for, no account. One button family (`.btn`).
 *
 * While giving is held the main button reads "Download free", as it has since
 * 2026-11-18. When giving is open (James, 2026-11-22: a suggested gift on
 * every download) it reads "Download", and the click raises the gift sheet
 * (components/DownloadGiftHost.tsx), which always offers "Download without
 * giving". The links themselves are the same in both states.
 */
import { Download } from "lucide-react";
import { Link } from "wouter";
import type { Ebook } from "@/data/ebooks";
import NAMES from "@/data/book-names.json";
import { useGivingOpen } from "@/lib/downloadGift";
import { productForFile } from "@shared/store";
import BuyButton from "@/components/store/BuyButton";
import OfferFacts from "@/components/store/OfferFacts";

export function FreeEbookButtons({
  title,
  pdf,
  epub,
  band = "page",
  size = "md",
}: {
  title: string;
  pdf: string;
  epub?: string;
  /** What it sits on: the page, or a charcoal band (dark in both themes). */
  band?: "page" | "charcoal";
  /** "sm" for cards in a list. */
  size?: "md" | "sm";
}) {
  const tone = band === "charcoal" ? " btn--on-dark" : "";
  const sm = size === "sm" ? " btn--sm" : "";
  const main = `btn${tone}${sm}`;
  const quiet = `btn btn--quiet${tone}${sm}`;
  const giving = useGivingOpen();
  // A book or booklet in the store is bought, then downloaded (James,
  // 2026-12-09): the one buy button stands where the download links were.
  const product = productForFile(pdf);
  if (product) return <BuyButton product={product} band={band} size={size} />;
  const free = giving ? "" : " free";
  return (
    <div className="ebook-actions">
      <a href={pdf} download className={main} aria-label={`Download ${title}${free}, as a PDF`}>
        <Download size={18} strokeWidth={1.75} aria-hidden="true" />
        <span>{giving ? "Download" : "Download free"}</span>
        <span className="ebook-actions__fmt">PDF</span>
      </a>
      {epub && (
        <a href={epub} download className={quiet} aria-label={`Download ${title}${free}, as an EPUB for e-readers`}>
          <span>EPUB</span>
        </a>
      )}
    </div>
  );
}

/** The one honest line for a book whose file still carries its old title. */
export function formerlyLine(formerly: string): string {
  return `Published earlier as ${formerly}. The file still carries that title.`;
}

/**
 * On a renamed book's own page: "Published earlier as <its last title>." (from
 * data/book-names.json), or the line above while its file still carries that
 * title. Nothing for a book that was never renamed. The cards carry only the
 * line above.
 */
export function earlierLine(book: Pick<Ebook, "slug" | "formerly">): string | null {
  if (book.formerly) return formerlyLine(book.formerly);
  const named = NAMES.books.find((b) => b.slug === book.slug);
  const was = named?.was[named.was.length - 1];
  return was ? `Published earlier as ${was.title}.` : null;
}

/** One free ebook as a card: cover, title (linked to its page when it has one), its line, the buttons. */
export function EbookCard({ book, headingLevel = 4 }: { book: Ebook; headingLevel?: 3 | 4 }) {
  const H = headingLevel === 3 ? "h3" : "h4";
  return (
    <article className="ebook-card" aria-labelledby={`eb-${book.slug}`}>
      <img className="ebook-card__cover" src={book.cover} alt="" width={96} height={144} loading="lazy" decoding="async" />
      <div>
        <H className="ebook-card__title" id={`eb-${book.slug}`}>
          {book.page ? <Link href={book.page}>{book.title}</Link> : book.title}
        </H>
        <p className="ebook-card__line">{book.line}</p>
        {book.formerly && <p className="ebook-card__formerly">{formerlyLine(book.formerly)}</p>}
        {productForFile(book.pdf) && <OfferFacts product={productForFile(book.pdf)!} />}
        <FreeEbookButtons title={book.title} pdf={book.pdf} epub={book.epub} size="sm" />
      </div>
    </article>
  );
}
