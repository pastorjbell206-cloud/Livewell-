/**
 * Checkout for the paid LiveWell Publishing storefront.
 *
 * The switch is the environment variable STAGED_CHECKOUT_ENABLED. It stays
 * off unless that value is exactly "true". Price IDs live in
 * shared/storefront-price-ids.json (237 live Option A prices), and three books
 * carry their own price in OWN_PRICES. The browser never chooses a price: the
 * server looks up `${slug}:${tier}`.
 */
import PRICE_IDS from "./storefront-price-ids.json" with { type: "json" };

export const STOREFRONT_CHECKOUT_STAGED_MESSAGE =
  "Checkout could not be opened.";

export type StorefrontTier = "individual" | "church";

export const STOREFRONT_STRIPE_PRICE_IDS: Record<string, string> = PRICE_IDS;

/**
 * Books sold at a price set here and sent with the checkout, so nothing has to
 * be made in the Stripe dashboard first. The key is the checkout slug, which
 * is also the name of the buyer's file (storefrontPdf.ts).
 */
export const OWN_PRICES: Record<string, { title: string; cents: number }> = {
  "a-higher-allegiance": { title: "A Higher Allegiance (PDF ebook)", cents: 699 },
  "blind-spots": { title: "Blind Spots (PDF ebook)", cents: 699 },
  "why-believe": { title: "Why Believe? (PDF ebook)", cents: 699 },
};
const OWN = "own:";

/** Off unless the environment says exactly "true". */
export function storefrontCheckoutEnabled(flag: string | undefined = process.env.STAGED_CHECKOUT_ENABLED): boolean {
  return flag === "true";
}

/** A Stripe Price ID, or "own:<slug>" for a book in OWN_PRICES; null when it is not sold. */
export function storefrontPriceId(slug: string, tier: StorefrontTier): string | null {
  if (tier === "individual" && Object.hasOwn(OWN_PRICES, slug)) return `${OWN}${slug}`;
  const id = STOREFRONT_STRIPE_PRICE_IDS[`${slug}:${tier}`];
  return typeof id === "string" && id.startsWith("price_") ? id : null;
}

/** What Stripe is asked to charge for a price from storefrontPriceId. */
export function storefrontLineItem(priceId: string) {
  if (!priceId.startsWith(OWN)) return { price: priceId, quantity: 1 };
  const { title, cents } = OWN_PRICES[priceId.slice(OWN.length)];
  return { price_data: { currency: "usd", unit_amount: cents, product_data: { name: title } }, quantity: 1 };
}

export type StorefrontCheckoutDecision =
  | { ok: false; reason: "staged" }
  | { ok: true; priceId: string };

export function storefrontCheckoutDecision(
  slug: string,
  tier: StorefrontTier,
  enabled: boolean = storefrontCheckoutEnabled(),
): StorefrontCheckoutDecision {
  if (!enabled) return { ok: false, reason: "staged" };
  const priceId = storefrontPriceId(slug, tier);
  if (!priceId) return { ok: false, reason: "staged" };
  return { ok: true, priceId };
}

/** The ebooks sold on /books. Someone who backs out of paying returns there, not to the study guides. */
export const BOOKS_PAGE_SLUGS = new Set([
  "deconstruction-of-faith", "the-reliability-of-scripture", "bible-and-homosexuality", "bible-and-transgender-identity",
  "critical-race-theory-biblical", "raising-believers-ebook", "church-governance", "change-without-casualties",
  "changing-the-unchangeable", "deacon-qualifications-and-selection", "what-elders-are-for", "qualified-elder",
  "finding-and-installing-elders", "when-elders-disagree", "removing-an-elder", "the-patient-pastor",
  "a-higher-allegiance", "blind-spots", "why-believe",
]);

export function storefrontSessionParams(
  priceId: string,
  origin: string,
  meta: { slug: string; tier: StorefrontTier; from?: string },
) {
  return {
    mode: "payment" as const,
    line_items: [storefrontLineItem(priceId)],
    allow_promotion_codes: true,
    success_url: `${origin}/studyguides?checkout=thanks&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}${BOOKS_PAGE_SLUGS.has(meta.slug) ? "/books" : "/studyguides"}`,
    metadata: { kind: "storefront", slug: meta.slug, tier: meta.tier, ...(meta.from ? { from: meta.from } : {}) },
  };
}

/**
 * Where the buyer's visit began ("facebook/christmas", "google.com",
 * "direct"), as client/src/lib/firstTouch.ts words it. Written on the Stripe
 * session so a sale can be traced to a channel. Anything not in that short
 * shape is dropped: it never holds an address, a name or a whole URL.
 */
export function checkoutFrom(raw: unknown): string | undefined {
  return typeof raw === "string" && /^[a-z0-9][a-z0-9_./-]{0,79}$/.test(raw) ? raw : undefined;
}

/**
 * The money is in. A session can be "complete" while a bank transfer is still
 * on its way, so its status alone never releases a file. A session a promotion
 * code brought to nothing needs no payment and counts.
 */
export function checkoutIsPaid(session: { payment_status?: string | null }): boolean {
  return session.payment_status === "paid" || session.payment_status === "no_payment_required";
}
