/**
 * POST /api/ebook/checkout
 * Body: { product }. The server owns the price, the name, and the return URLs.
 */
import { forSaleProduct } from "../../shared/ebookCatalog.js";
import {
  CHECKOUT_LIMIT,
  allowRate,
  checkoutOrigin,
  checkoutParams,
  clientIp,
  ebookDeps,
  isStripeCheckoutUrl,
  json,
  logEbook,
  newOrderId,
  priceTampered,
  readLimitedBody,
  storeEnabled,
} from "../_ebookLib.js";

const CLOSED = "The ebook store is not open.";
const REFUSED = "That request was refused.";

export async function POST(request: Request): Promise<Response> {
  const deps = ebookDeps();
  if (!storeEnabled()) return json(503, { error: CLOSED });
  if (!allowRate(`checkout:${clientIp(request)}`, CHECKOUT_LIMIT, deps.now())) {
    return json(429, { error: "Too many requests. Try again in a moment." });
  }
  const origin = checkoutOrigin(request);
  if (!origin) return json(403, { error: REFUSED });

  const bodyRead = await readLimitedBody(request);
  if (!bodyRead.ok) return json(bodyRead.status, { error: REFUSED });
  let parsed: unknown;
  try {
    parsed = bodyRead.text ? JSON.parse(bodyRead.text) : null;
  } catch {
    return json(400, { error: REFUSED });
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return json(400, { error: REFUSED });
  const body = parsed as Record<string, unknown>;
  const productId = typeof body.product === "string" ? body.product : "";
  const product = forSaleProduct(productId);
  if (!product) return json(400, { error: "Unknown book." });
  if (priceTampered(body, product)) return json(400, { error: REFUSED });

  const stripe = deps.getStripe();
  if (!stripe) {
    logEbook({ op: "checkout", result: "unconfigured" });
    return json(503, { error: CLOSED });
  }

  const order = newOrderId();
  try {
    const session = await stripe.checkout.sessions.create(checkoutParams(origin, order, productId, product), {
      idempotencyKey: order,
    });
    const url = session.url ?? "";
    if (!isStripeCheckoutUrl(url)) {
      logEbook({ op: "checkout", order, product: productId, result: "bad-url" });
      return json(502, { error: REFUSED });
    }
    logEbook({ op: "checkout", order, product: productId, amount: product.priceCents });
    return json(200, { url });
  } catch (err) {
    const code = err && typeof err === "object" && "code" in err ? String((err as { code?: unknown }).code ?? "error") : "error";
    logEbook({ op: "checkout", order, product: productId, result: code });
    return json(502, { error: REFUSED });
  }
}
