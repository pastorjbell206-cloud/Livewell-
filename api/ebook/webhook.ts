/**
 * POST /api/ebook/webhook
 * Signature is checked against the raw body. Gifts and every other kind
 * are acknowledged and ignored. Delivery does not wait on this route.
 */
import type Stripe from "stripe";
import {
  ebookDeps,
  json,
  logEbook,
  payState,
  retrievePaidSession,
  type SessionLike,
} from "../_ebookLib.js";

function webhookSecret(): string {
  return process.env.STRIPE_EBOOK_WEBHOOK_SECRET?.trim() ?? "";
}

function metaKind(meta: Stripe.Metadata | null | undefined): string {
  return String(meta?.kind ?? "");
}

export async function POST(request: Request): Promise<Response> {
  const deps = ebookDeps();
  const stripe = deps.getStripe();
  const secret = webhookSecret();
  if (!stripe || !secret) return json(500, { received: false });

  const raw = await request.text();
  const signature = request.headers.get("stripe-signature") ?? "";
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(raw, signature, secret, 300);
  } catch {
    return json(400, { error: "Invalid signature." });
  }

  try {
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      const posted = event.data.object as Stripe.Checkout.Session;
      if (metaKind(posted.metadata) !== "ebook") {
        logEbook({ op: "webhook", event: event.type, result: "ignored" });
        return json(200, { received: true });
      }
      const session = (await retrievePaidSession(stripe, posted.id)) as SessionLike;
      const state = payState(session, deps.now());
      logEbook({
        op: "webhook",
        event: event.type,
        order: String(session.metadata?.order ?? ""),
        product: String(session.metadata?.product ?? ""),
        amount: session.amount_total ?? null,
        result: state,
      });
      if (state === "paid" && session.id) {
        const email = session.customer_details?.email || session.customer_email || null;
        await deps.recordSale({
          sessionId: session.id,
          slug: String(session.metadata?.product ?? ""),
          email,
          amountTotal: session.amount_total ?? null,
          currency: session.currency ?? null,
        });
      }
      return json(200, { received: true });
    }

    if (event.type === "charge.refunded" || event.type === "charge.dispute.created") {
      const charge = event.data.object as Stripe.Charge;
      let kind = metaKind(charge.metadata);
      const piId = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
      if (kind !== "ebook" && piId) {
        const pi = await stripe.paymentIntents.retrieve(piId);
        kind = metaKind(pi.metadata);
      }
      if (kind !== "ebook") {
        logEbook({ op: "webhook", event: event.type, result: "ignored" });
        return json(200, { received: true });
      }
      logEbook({
        op: "webhook",
        event: event.type,
        order: String(charge.metadata?.order ?? ""),
        product: String(charge.metadata?.product ?? ""),
        amount: charge.amount ?? null,
        result: event.type === "charge.refunded" ? "refunded" : "disputed",
      });
      return json(200, { received: true });
    }

    return json(200, { received: true });
  } catch (err) {
    const code = err && typeof err === "object" && "code" in err ? String((err as { code?: unknown }).code ?? "error") : "error";
    logEbook({ op: "webhook", event: event.type, result: code });
    return json(500, { received: false });
  }
}
