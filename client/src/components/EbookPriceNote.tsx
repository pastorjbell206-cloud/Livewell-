/**
 * "Ebook, $6.99" on a shelf card. Nothing when the store is off, and nothing
 * for a book the catalog does not sell.
 */
import { ebookPriceLabel } from "@shared/ebookCatalog";
import { useProductForSale } from "@/lib/ebookStore";

export default function EbookPriceNote({ slug }: { slug: string }) {
  const sale = useProductForSale(slug);
  if (!sale) return null;
  return (
    <span style={{ display: "block", marginTop: "6px", fontFamily: "var(--U)", fontSize: "13px", lineHeight: 1.5, color: "var(--ink-muted)" }}>
      {ebookPriceLabel(sale.priceCents)}
    </span>
  );
}
