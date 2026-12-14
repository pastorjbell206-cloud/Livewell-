/**
 * GET /api/ebook/links?session_id= or ?o=
 * Confirms the payment with Stripe, then returns two short-lived file links.
 */
import {
  LINK_SECONDS,
  READ_LIMIT,
  accessDays,
  allowRate,
  clientIp,
  ebookDeps,
  isOrderId,
  isSessionId,
  issueLinks,
  json,
  linkSecret,
  payState,
  retrievePaidSession,
  sessionForOrder,
  sessionProduct,
  type SessionLike,
} from "../_ebookLib.js";

export async function GET(request: Request): Promise<Response> {
  const deps = ebookDeps();
  if (!allowRate(`links:${clientIp(request)}`, READ_LIMIT, deps.now())) {
    return json(429, { error: "Too many requests. Try again in a moment." });
  }
  const url = new URL(request.url);
  const sessionId = url.searchParams.get("session_id")?.trim() ?? "";
  const order = url.searchParams.get("o")?.trim() ?? "";
  if (!sessionId && !order) return json(400, { status: "unpaid" });
  if (sessionId && !isSessionId(sessionId)) return json(402, { status: "unpaid" });
  if (order && !isOrderId(order)) return json(402, { status: "unpaid" });

  const stripe = deps.getStripe();
  const secret = linkSecret();
  if (!stripe || !secret) return json(503, { status: "unavailable" });

  let session: SessionLike;
  try {
    session = sessionId ? await retrievePaidSession(stripe, sessionId) : ((await sessionForOrder(stripe, order)) ?? { payment_status: "unpaid", metadata: { kind: "ebook", product: "blind-spots" } });
  } catch {
    return json(503, { status: "unavailable" });
  }

  const state = payState(session, deps.now());
  if (state === "unavailable") return json(503, { status: "unavailable" });
  if (state === "refunded" || state === "disputed") return json(403, { status: "refunded" });
  if (state === "expired") return json(410, { status: "expired", accessDays: accessDays() });
  if (state !== "paid") return json(402, { status: "unpaid" });

  const product = sessionProduct(session);
  if (!product) return json(402, { status: "unpaid" });
  try {
    return json(200, {
      status: "paid",
      title: product.title,
      expiresInSeconds: LINK_SECONDS,
      accessDays: accessDays(),
      files: issueLinks(session, secret, deps.now()),
    });
  } catch {
    return json(503, { status: "unavailable" });
  }
}
