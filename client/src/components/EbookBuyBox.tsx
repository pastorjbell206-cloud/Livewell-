/**
 * The buy box for a direct-sale ebook. Renders nothing unless
 * EBOOK_STORE_ENABLED is on. The browser sends only the product id.
 */
import { useState } from "react";
import { Link } from "wouter";
import { EBOOK_HELP_EMAIL, buyButtonLabel, ebookPriceLabel } from "@shared/ebookCatalog";
import { useProductForSale } from "@/lib/ebookStore";

export const CHECKOUT_ERROR = "Checkout could not be opened. Nothing was charged. Try again in a moment.";

function isCheckoutUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname === "checkout.stripe.com";
  } catch {
    return false;
  }
}

export default function EbookBuyBox({
  product,
  tone = "page",
  amazonUrl,
}: {
  product: string;
  tone?: "page" | "charcoal";
  /** Shown only when a real Amazon address exists. */
  amazonUrl?: string | null;
}) {
  const sale = useProductForSale(product);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!sale) return null;

  const onDark = tone === "charcoal";
  const ink = onDark ? "var(--charcoal-fg)" : "var(--ink)";
  const quiet = onDark ? "var(--charcoal-fg-muted)" : "var(--ink-muted)";
  const button = onDark ? "btn btn--on-dark" : "btn";

  async function buy() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/ebook/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product }),
      });
      const data: unknown = await res.json().catch(() => null);
      const url = data && typeof data === "object" && "url" in data ? String((data as { url: unknown }).url) : "";
      if (!res.ok || !isCheckoutUrl(url)) {
        setError(CHECKOUT_ERROR);
        setBusy(false);
        return;
      }
      window.location.assign(url);
    } catch {
      setError(CHECKOUT_ERROR);
      setBusy(false);
    }
  }

  return (
    <section aria-label="Buy the ebook" style={{ maxWidth: "46ch" }}>
      <p className="eyebrow" style={{ color: "var(--mustard)", margin: "0 0 10px" }}>
        Ebook
      </p>
      <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 400, margin: "0 0 12px", color: "inherit" }}>
        Read Blind Spots now
      </h2>
      <p style={{ fontFamily: "var(--B)", fontSize: "16px", lineHeight: 1.7, color: ink, margin: "0 0 8px" }}>
        {ebookPriceLabel(sale.priceCents).replace("Ebook, ", "")}. You get the EPUB and the PDF.
      </p>
      <p style={{ fontFamily: "var(--B)", fontSize: "16px", lineHeight: 1.7, color: ink, margin: "0 0 18px" }}>
        Pay by card through Stripe. The download page opens as soon as you pay, and Stripe emails you a receipt.
      </p>
      <button type="button" className={button} onClick={buy} disabled={busy} aria-busy={busy}>
        {buyButtonLabel(sale.priceCents)}
      </button>
      {error ? (
        <p role="alert" style={{ fontFamily: "var(--B)", fontSize: "15px", lineHeight: 1.6, color: ink, margin: "14px 0 0" }}>
          {error}
        </p>
      ) : null}
      <p style={{ fontFamily: "var(--B)", fontSize: "14px", lineHeight: 1.65, color: quiet, margin: "16px 0 0" }}>
        Sales are final once you download. If a file fails, arrives damaged, or you were charged in error, write to us within 30 days and we will fix it or refund you.
      </p>
      <p style={{ fontFamily: "var(--B)", fontSize: "14px", lineHeight: 1.65, color: quiet, margin: "10px 0 0" }}>
        Questions: <a href={`mailto:${EBOOK_HELP_EMAIL}`}>{EBOOK_HELP_EMAIL}</a> or the <Link href="/contact">contact page</Link>.
      </p>
      {amazonUrl ? (
        <p style={{ fontFamily: "var(--B)", fontSize: "15px", margin: "14px 0 0" }}>
          <a href={amazonUrl} target="_blank" rel="noopener noreferrer">
            Also on Amazon.
          </a>
        </p>
      ) : null}
    </section>
  );
}
