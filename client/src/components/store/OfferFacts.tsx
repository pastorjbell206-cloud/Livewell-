/**
 * What a buyer gets, said the same way on every card and page: the price,
 * "Ebook (EPUB and PDF), delivered instantly", and "Paperback coming soon"
 * where a print edition is planned.
 */
import { DELIVERY_LINE, PRINT_COMING_LINE, formatPrice, type Product } from "@shared/store";
import "./store.css";

export default function OfferFacts({ product, band = "page" }: { product: Product; band?: "page" | "charcoal" }) {
  const delivery = product.kind === "booklet" ? DELIVERY_LINE.replace("Ebook", "Booklet") : DELIVERY_LINE;
  return (
    <ul className={`store-facts${band === "charcoal" ? " store-facts--on-dark" : ""}`}>
      <li className="store-facts__price">{formatPrice(product.priceCents)}</li>
      <li>{delivery}</li>
      {product.pages ? <li>{product.pages} pages</li> : null}
      {product.printComing && <li className="store-facts__print">{PRINT_COMING_LINE}</li>}
    </ul>
  );
}
