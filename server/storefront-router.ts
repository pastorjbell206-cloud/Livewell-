/**
 * Storefront checkout, the dev runtime. Mirrored by hand in api/index.ts
 * ("storefront.createCheckout"). The gate and the Stripe request live in
 * shared/storefrontCheckout.ts.
 *
 * STAGED_CHECKOUT_ENABLED defaults to false. While it is false, or while no
 * Price ID is configured, this refuses before Stripe is called. Nothing is
 * stored and nothing about the buyer is logged.
 */
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { checkoutFrom, STOREFRONT_CHECKOUT_STAGED_MESSAGE, storefrontCheckoutDecision, storefrontCheckoutEnabled } from "@shared/storefrontCheckout";
import { publicProcedure, router } from "./_core/trpc";
import { createStorefrontCheckoutSession } from "./stripe-service";

const PRODUCTION_SITE_URL = "https://readlivewell.com";

function siteOrigin(req: unknown): string {
  const r = (req ?? {}) as { headers?: Record<string, string | string[] | undefined>; protocol?: string };
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || "";
  const host = first(r.headers?.["x-forwarded-host"]) || first(r.headers?.host);
  const proto = first(r.headers?.["x-forwarded-proto"]) || r.protocol || "https";
  return host ? `${proto}://${host}` : PRODUCTION_SITE_URL;
}

export const storefrontRouter = router({
  /** Whether a paid checkout can start. False until the environment switch is exactly "true". */
  status: publicProcedure.query(() => ({ open: storefrontCheckoutEnabled() })),

  createCheckout: publicProcedure
    .input(z.object({ slug: z.string().min(1).max(160), tier: z.enum(["individual", "church"]), from: z.unknown().optional() }))
    .mutation(async ({ input, ctx }) => {
      const decision = storefrontCheckoutDecision(input.slug, input.tier);
      if (!decision.ok) {
        throw new TRPCError({ code: "BAD_REQUEST", message: STOREFRONT_CHECKOUT_STAGED_MESSAGE });
      }
      try {
        const { sessionUrl } = await createStorefrontCheckoutSession(decision.priceId, siteOrigin(ctx.req), { slug: input.slug, tier: input.tier, from: checkoutFrom(input.from) });
        if (!sessionUrl) throw new Error("no checkout address");
        return { sessionUrl };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error("[storefront] checkout was not started");
        throw new TRPCError({ code: "BAD_REQUEST", message: STOREFRONT_CHECKOUT_STAGED_MESSAGE });
      }
    }),
});
