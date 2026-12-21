/** LiveWell Publishing's Amazon Associates tag. Appended to every outbound Amazon link. */
export const AMAZON_ASSOCIATE_TAG = "livewell0b41-20";

export const AMAZON_ASSOCIATE_DISCLOSURE =
  "As an Amazon Associate, LiveWell Publishing earns from qualifying purchases.";

const AMAZON_HOST = /(^|\.)amazon\.[a-z.]+$/i;
const ASIN = /^[A-Z0-9]{10}$/;

/**
 * Add the associate tag to an Amazon URL, keeping every other query parameter.
 * A non-Amazon URL is returned unchanged.
 */
export function withAmazonTag(href: string): string {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return href;
  }
  if (!AMAZON_HOST.test(url.hostname)) return href;
  url.searchParams.set("tag", AMAZON_ASSOCIATE_TAG);
  return url.toString();
}

/**
 * A product URL for a live ASIN. An empty or malformed ASIN returns null,
 * so a button stays "Coming soon on Amazon" and is never a broken link.
 */
export function amazonProductUrl(asin: string): string | null {
  const id = asin.trim();
  if (!ASIN.test(id)) return null;
  return withAmazonTag(`https://www.amazon.com/dp/${id}`);
}
