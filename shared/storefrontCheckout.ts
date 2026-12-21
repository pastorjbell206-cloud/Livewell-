/**
 * Staged checkout for the study-guide and pastor-resource storefront.
 *
 * STAGED_CHECKOUT_ENABLED is the one switch. It stays false until James
 * approves the prices on the page and live Stripe Price IDs are filled in
 * STOREFRONT_STRIPE_PRICE_IDS. While it is false, neither runtime calls
 * Stripe. A Price ID is looked up here, never taken from the browser, and a
 * session uses that Price ID only (no inline price_data).
 *
 * Key: `${slug}:${tier}` for example `addiction-and-recovery:individual`.
 */
export const STAGED_CHECKOUT_ENABLED = false;

export const STOREFRONT_CHECKOUT_STAGED_MESSAGE =
  "Checkout staged. Pending pricing approval.";

export type StorefrontTier = "individual" | "church";

export const STOREFRONT_STRIPE_PRICE_IDS: Record<string, string> = {};

export function storefrontPriceId(slug: string, tier: StorefrontTier): string | null {
  const id = STOREFRONT_STRIPE_PRICE_IDS[`${slug}:${tier}`];
  return typeof id === "string" && id.startsWith("price_") ? id : null;
}

export type StorefrontCheckoutDecision =
  | { ok: false; reason: "staged" }
  | { ok: true; priceId: string };

/** False, or a missing Price ID, both stay staged. Nothing is charged. */
export function storefrontCheckoutDecision(slug: string, tier: StorefrontTier): StorefrontCheckoutDecision {
  if (!STAGED_CHECKOUT_ENABLED) return { ok: false, reason: "staged" };
  const priceId = storefrontPriceId(slug, tier);
  if (!priceId) return { ok: false, reason: "staged" };
  return { ok: true, priceId };
}

/**
 * The Stripe Checkout request for a Price ID James has already created.
 * Amounts are not set here.
 */
export function storefrontSessionParams(
  priceId: string,
  origin: string,
  meta: { slug: string; tier: StorefrontTier },
) {
  return {
    mode: "payment" as const,
    line_items: [{ price: priceId, quantity: 1 }],
    allow_promotion_codes: true,
    success_url: `${origin}/study-guides?checkout=thanks`,
    cancel_url: `${origin}/study-guides`,
    metadata: { kind: "storefront", slug: meta.slug, tier: meta.tier },
  };
}
