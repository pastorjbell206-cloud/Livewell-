/**
 * The direct-sale catalog. Pure data: no secrets, no file bytes.
 *
 * Only Blind Spots is for sale (James, 2026-12-14), at $6.99, EPUB and PDF
 * together. A Higher Allegiance and Why Believe? have no entry, so the API
 * cannot sell them. The files themselves live in the private Blob store.
 * These paths are the object names, not public URLs.
 */

export const EBOOK_HELP_EMAIL = "Pastorjbell206@gmail.com";

/** Stripe Tax: downloaded ebook, permanent rights. https://docs.stripe.com/tax/tax-codes */
export const EBOOK_TAX_CODE = "txcd_10302000";

export const CHECKOUT_SUBMIT_MESSAGE =
  "You will get the EPUB and the PDF on the next page, and a Stripe receipt by email. Questions: Pastorjbell206@gmail.com.";

export const CANONICAL_ORIGIN = "https://www.livewellbyjamesbell.co";

export const DOWNLOAD_LINK_SECONDS = 600;

export type EbookFormat = "epub" | "pdf";

export interface EbookFile {
  blobPath: string;
  downloadName: string;
  contentType: string;
  label: string;
}

export interface EbookProduct {
  title: string;
  author: string;
  imprint: string;
  /** Stripe line-item name. The page cannot change it. */
  checkoutName: string;
  checkoutDescription: string;
  priceCents: number;
  currency: "usd";
  forSale: boolean;
  files: Record<EbookFormat, EbookFile>;
  bookPage: string;
  thanksPage: string;
}

export const EBOOK_CATALOG: Record<string, EbookProduct> = {
  "blind-spots": {
    title: "Blind Spots",
    author: "James C. Bell",
    imprint: "LiveWell Press",
    checkoutName: "Blind Spots (ebook: EPUB and PDF)",
    checkoutDescription: "James C. Bell. LiveWell Press.",
    priceCents: 699,
    currency: "usd",
    forSale: true,
    files: {
      epub: {
        blobPath: "ebooks/blind-spots/Blind-Spots_James-C-Bell.epub",
        downloadName: "Blind-Spots_James-C-Bell.epub",
        contentType: "application/epub+zip",
        label: "Download the EPUB",
      },
      pdf: {
        blobPath: "ebooks/blind-spots/Blind-Spots_James-C-Bell.pdf",
        downloadName: "Blind-Spots_James-C-Bell.pdf",
        contentType: "application/pdf",
        label: "Download the PDF",
      },
    },
    bookPage: "/books/blind-spots",
    thanksPage: "/books/blind-spots/thanks",
  },
};

export function ebookProduct(id: string): EbookProduct | undefined {
  return EBOOK_CATALOG[id];
}

export function forSaleProduct(id: string): EbookProduct | undefined {
  const product = ebookProduct(id);
  return product?.forSale ? product : undefined;
}

/** "Ebook, $6.99" from the catalog cents, so the page cannot invent a price. */
export function ebookPriceLabel(cents: number): string {
  const dollars = cents / 100;
  const text = dollars.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `Ebook, $${text}`;
}

export function buyButtonLabel(cents: number): string {
  const dollars = cents / 100;
  const text = dollars.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `Buy the ebook, $${text}`;
}

export function receiptDescription(origin: string, order: string, product: EbookProduct): string {
  return `${product.title} by ${product.author}, ebook (EPUB and PDF). Download again: ${origin}${product.thanksPage}?o=${order}`;
}
