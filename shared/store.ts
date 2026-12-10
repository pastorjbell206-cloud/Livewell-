/**
 * The store (James, 2026-12-09: "really focus on the books and the things that
 * I sell, from the PDFs to the ebooks"; asked to choose, he picked "Paid: buy,
 * then download"). Every ebook and every booklet for church leaders is sold:
 * the buyer pays through Stripe Checkout and then downloads both files, the
 * EPUB and the PDF. Nothing else on the site is sold; the printables keep
 * their suggested gift (shared/downloads.ts).
 *
 * ONE LIST for the pages and for the production function (api/index.ts): the
 * products are read from the two data files the site already keeps
 * (client/src/data/ebooks.ts, client/src/data/booklets.ts), and each price is
 * the amount James already set for that book on the suggested-gift ladder
 * (shared/downloads.ts: $8.99 a full book down to $3.99 a booklet). No price
 * is typed here.
 *
 * The files are not public. They live in content/store-files/ under the same
 * path the data gives (`/ebook/<id>/<File>.pdf`), are bundled into the
 * function (vercel.json includeFiles), and reach a buyer only through
 * /api/download after Stripe says the session is paid.
 *
 * Pure data and pure functions: no secrets, no Node, no React.
 */
import { FREE_EBOOKS } from "../client/src/data/ebooks.js";
import { BOOKLETS } from "../client/src/data/booklets.js";
import { suggestedCents } from "./downloads.js";

export type ProductKind = "book" | "booklet";
export type FileFormat = "epub" | "pdf";

export interface Product {
  /** The book's folder under /ebook/ (never changes, even when a book is renamed). */
  id: string;
  /** The book's address word, as the rest of the site uses it. */
  slug: string;
  kind: ProductKind;
  title: string;
  subtitle: string;
  /** One line about the book, from its own data. */
  line: string;
  priceCents: number;
  /** Pages in the PDF, when known. */
  pages?: number;
  cover: string;
  /** The book's own page, when it has one. */
  page?: string;
  files: Partial<Record<FileFormat, string>>;
  /** A printed edition is planned and not out yet. */
  printComing: boolean;
}

/** The one book with a print edition planned (the paperback is set up on KDP, not yet out). */
const PRINT_COMING = new Set(["when-god-bless-america"]);

const folderOf = (pdf: string) => pdf.split("/")[2];

export const PRODUCTS: Product[] = [
  ...FREE_EBOOKS.map((b): Product => {
    const id = folderOf(b.pdf);
    return {
      id,
      slug: b.slug,
      kind: "book",
      title: b.title,
      subtitle: b.sub,
      line: b.line,
      priceCents: suggestedCents(`ebook:${id}`),
      pages: b.pages,
      cover: b.cover,
      page: b.page,
      files: { epub: b.epub, pdf: b.pdf },
      printComing: PRINT_COMING.has(id),
    };
  }),
  ...BOOKLETS.map((b): Product => {
    const id = folderOf(b.pdf);
    return {
      id,
      slug: b.slug,
      kind: "booklet",
      title: b.title,
      subtitle: b.subtitle,
      line: b.note,
      priceCents: suggestedCents(`ebook:${id}`),
      pages: b.pages,
      cover: `/covers/${id}-400.webp`,
      page: undefined,
      files: { epub: b.epub, pdf: b.pdf },
      printComing: PRINT_COMING.has(id),
    };
  }),
];

export function productById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

/** The product a file address belongs to ("/ebook/<id>/<File>.pdf"), or undefined. */
export function productForFile(href: string): Product | undefined {
  const m = href.match(/^\/ebook\/([a-z0-9-]+)\//);
  return m ? productById(m[1]) : undefined;
}

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

/** What the buyer gets, said the same way everywhere. */
export const DELIVERY_LINE = "Ebook (EPUB and PDF), delivered instantly";
export const PRINT_COMING_LINE = "Paperback coming soon";

export const STORE_PATH = "/store";
export const STORE_THANKS_PATH = "/store/thanks";

/** What Stripe's checkout page names the item. */
export function checkoutName(p: Product): string {
  return `${p.title} (${p.kind === "booklet" ? "Booklet" : "Ebook"}: EPUB and PDF)`;
}

/** The Stripe Checkout request for one product. The origin comes from the request, never the page. */
export function productCheckoutParams(p: Product, origin: string) {
  return {
    mode: "payment" as const,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: p.priceCents,
          product_data: {
            name: checkoutName(p),
            description: `${DELIVERY_LINE}. James Bell.`,
          },
        },
      },
    ],
    metadata: { kind: "store", product: p.id },
    success_url: `${origin}${STORE_THANKS_PATH}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}${p.page ?? STORE_PATH}`,
  };
}

/** The served file name for a download. */
export function fileName(p: Product, format: FileFormat): string | undefined {
  const href = p.files[format];
  return href ? href.split("/").pop() : undefined;
}
