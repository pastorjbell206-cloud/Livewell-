/**
 * GET /api/ebook/file?t=
 * Checks the signed token and the payment, then streams the private file.
 */
import {
  DISPUTED_BODY,
  DISPUTED_TITLE,
  EXPIRED_BODY,
  EXPIRED_TITLE,
  READ_LIMIT,
  REFUNDED_BODY,
  REFUNDED_TITLE,
  allowRate,
  clientIp,
  ebookDeps,
  htmlPage,
  linkSecret,
  payState,
  retrievePaidSession,
  sessionProduct,
  verifyDownloadToken,
  windowBody,
  WINDOW_TITLE,
} from "../_ebookLib.js";

export async function GET(request: Request): Promise<Response> {
  const deps = ebookDeps();
  if (!allowRate(`file:${clientIp(request)}`, READ_LIMIT, deps.now())) {
    return htmlPage(429, "Too many requests", "Try again in a moment.");
  }
  const token = new URL(request.url).searchParams.get("t")?.trim() ?? "";
  const secret = linkSecret();
  const checked = verifyDownloadToken(secret, token, deps.now());
  if (!checked.ok) return htmlPage(410, EXPIRED_TITLE, EXPIRED_BODY);

  const stripe = deps.getStripe();
  if (!stripe) return htmlPage(503, "We could not reach Stripe", "Your payment is safe. Try again in a moment.");

  let session;
  try {
    session = await retrievePaidSession(stripe, checked.sid);
  } catch {
    return htmlPage(503, "We could not reach Stripe", "Your payment is safe. Try again in a moment.");
  }

  const state = payState(session, deps.now());
  if (state === "refunded") return htmlPage(403, REFUNDED_TITLE, REFUNDED_BODY);
  if (state === "disputed") return htmlPage(403, DISPUTED_TITLE, DISPUTED_BODY);
  if (state === "expired") return htmlPage(410, WINDOW_TITLE, windowBody());
  if (state !== "paid") return htmlPage(402, "No payment found", "This page did not find a finished payment, so nothing was charged.");

  const product = sessionProduct(session);
  const file = product?.files[checked.fmt];
  if (!product || !file) return htmlPage(410, EXPIRED_TITLE, EXPIRED_BODY);

  let blob;
  try {
    blob = await deps.readBlob(file.blobPath);
  } catch {
    blob = null;
  }
  if (!blob) {
    return htmlPage(404, "The file is not available yet", "Write to Pastorjbell206@gmail.com and include the email you used to pay.");
  }

  const headers = new Headers({
    "Content-Type": file.contentType,
    "Content-Disposition": `attachment; filename="${file.downloadName}"`,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex",
  });
  if (blob.size > 0) headers.set("Content-Length", String(blob.size));
  return new Response(blob.stream, { status: 200, headers });
}
