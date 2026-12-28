import { kdpKindleUrl, kdpPaperbackUrl, type KdpBook } from "@/lib/kdpBooks";
import { track } from "@/lib/telemetry";

function Slot({ book, name, edition, href }: { book: KdpBook; name: string; edition: string; href: string | null }) {
  if (!href) {
    return (
      <div className="sf-slot">
        <span className="sf-slot__name">{name}</span>
        <span className="sf-slot__state">{book.inReview ? "In review at Amazon" : "Coming soon on Amazon"}</span>
      </div>
    );
  }
  return (
    <a
      className="sf-slot"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("book_cta_click", { book: book.slug, destination: "amazon", edition })}
    >
      <span className="sf-slot__name">{name}</span>
      <span className="sf-slot__state">
        Buy on Amazon
        <span className="sr-only"> (opens in a new tab)</span>
      </span>
    </a>
  );
}

/** Kindle and paperback. Empty ASINs render as text, never as links. */
export default function AmazonSlots({ book }: { book: KdpBook }) {
  return (
    <div className="sf-slots">
      <Slot book={book} name="Kindle eBook" edition="kindle" href={kdpKindleUrl(book)} />
      <Slot book={book} name="Paperback" edition="paperback" href={kdpPaperbackUrl(book)} />
    </div>
  );
}
