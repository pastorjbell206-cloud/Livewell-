/**
 * Checkout for the paid LiveWell Publishing storefront.
 *
 * The switch is the environment variable STAGED_CHECKOUT_ENABLED. It stays
 * off unless that value is exactly "true". Price IDs live in
 * shared/storefront-price-ids.json (237 live Option A prices). The browser
 * never chooses a price: the server looks up `${slug}:${tier}`.
 */
import PRICE_IDS from "./storefront-price-ids.json" with { type: "json" };

export const STOREFRONT_CHECKOUT_STAGED_MESSAGE =
  "Checkout staged. Pending pricing approval.";

export type StorefrontTier = "individual" | "church";

export const STOREFRONT_STRIPE_PRICE_IDS: Record<string, string> = PRICE_IDS;

/** Off unless the environment says exactly "true". */
export function storefrontCheckoutEnabled(flag: string | undefined = process.env.STAGED_CHECKOUT_ENABLED): boolean {
  return flag === "true";
}

export function storefrontPriceId(slug: string, tier: StorefrontTier): string | null {
  const id = STOREFRONT_STRIPE_PRICE_IDS[`${slug}:${tier}`];
  return typeof id === "string" && id.startsWith("price_") ? id : null;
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

export function storefrontSessionParams(
  priceId: string,
  origin: string,
  meta: { slug: string; tier: StorefrontTier },
) {
  return {
    mode: "payment" as const,
    line_items: [{ price: priceId, quantity: 1 }],
    allow_promotion_codes: true,
    success_url: `${origin}/studyguides?checkout=thanks&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/studyguides`,
    metadata: { kind: "storefront", slug: meta.slug, tier: meta.tier },
  };
}
