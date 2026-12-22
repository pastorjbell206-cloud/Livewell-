/**
 * Private paid PDFs live in the livewell-paid-pdfs Blob store.
 * The key is storefront-pdfs/${slug}.pdf.
 * Reads use STOREFRONT_PDF_BLOB_READ_WRITE_TOKEN only. The public films
 * store token is never read here.
 */
export const STOREFRONT_PDF_PREFIX = "storefront-pdfs";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function storefrontPdfKey(slug: string): string {
  if (!SLUG.test(slug)) throw new Error("Unknown storefront slug");
  return `${STOREFRONT_PDF_PREFIX}/${slug}.pdf`;
}

/** The paid-PDF store token. Missing means the file cannot be served. */
export function storefrontPdfBlobToken(env: NodeJS.ProcessEnv = process.env): string {
  const token = env.STOREFRONT_PDF_BLOB_READ_WRITE_TOKEN || "";
  if (!token) throw new Error("Paid PDF store is not configured");
  return token;
}
