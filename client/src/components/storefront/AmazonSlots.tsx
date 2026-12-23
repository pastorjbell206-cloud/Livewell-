import { kdpKindleUrl, kdpPaperbackUrl, type KdpBook } from "@/lib/kdpBooks";

function Slot({ name, href }: { name: string; href: string | null }) {
  if (!href) {
    return (
      <div className="sf-slot">
        <span className="sf-slot__name">{name}</span>
        <span className="sf-slot__state">Coming soon on Amazon</span>
      </div>
    );
  }
  return (
    <a className="sf-slot" href={href} target="_blank" rel="noopener noreferrer">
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
      <Slot name="Kindle eBook" href={kdpKindleUrl(book)} />
      <Slot name="Paperback" href={kdpPaperbackUrl(book)} />
    </div>
  );
}
