/**
 * Stream one paid PDF after Stripe says the Checkout Session is paid.
 * The blob token is the paid-PDF store's, never the films store's.
 */
import { get } from "@vercel/blob";
import { storefrontPdfBlobToken, storefrontPdfKey } from "@shared/storefrontPdf";

export async function readPaidPdf(slug: string): Promise<{ stream: ReadableStream<Uint8Array>; filename: string } | null> {
  const key = storefrontPdfKey(slug);
  const token = storefrontPdfBlobToken();
  const result = await get(key, { access: "private", token, useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  return { stream: result.stream, filename: `${slug}.pdf` };
}
