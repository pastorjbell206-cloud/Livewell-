/**
 * The one buy button (James, 2026-12-09: "Paid: buy, then download"). It
 * names what is bought and its price, sends only the product id to
 * /api/checkout, and takes the buyer to Stripe's own checkout page. After
 * paying, Stripe sends them to /store/thanks, where both files wait.
 *
 * One look site-wide: the site's `.btn` (on a dark band, `.btn--on-dark`).
 */
import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { formatPrice, type Product } from "@shared/store";
import "./store.css";

const FAILED = "Checkout could not be opened. Nothing was charged. Try again in a moment.";

export function buyLabel(p: Product): string {
  return `Buy the ${p.kind === "booklet" ? "booklet" : "ebook"}, ${formatPrice(p.priceCents)}`;
}

export default function BuyButton({
  product,
  band = "page",
  size = "md",
}: {
  product: Product;
  band?: "page" | "charcoal";
  size?: "md" | "sm";
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function buy() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: product.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && typeof data?.url === "string" && /^https:\/\/checkout\.stripe\.com\//.test(data.url)) {
        window.location.assign(data.url);
        return;
      }
      setError(FAILED);
    } catch {
      setError(FAILED);
    }
    setBusy(false);
  }

  const cls = `btn${band === "charcoal" ? " btn--on-dark" : ""}${size === "sm" ? " btn--sm" : ""} store-buy`;
  return (
    <div className="store-buy-wrap">
      <button type="button" className={cls} onClick={buy} disabled={busy} aria-busy={busy} aria-label={`${buyLabel(product)}: ${product.title}`}>
        <ShoppingBag size={18} strokeWidth={1.75} aria-hidden="true" />
        <span>{busy ? "Opening checkout" : buyLabel(product)}</span>
      </button>
      {error && (
        <p className="store-buy-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
