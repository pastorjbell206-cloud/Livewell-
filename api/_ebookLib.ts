/**
 * Shared helpers for the ebook store functions. A leading underscore keeps
 * this file off the route table. The page sends a product id. Price, name,
 * tax, and return URLs are decided here.
 */
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { get as getBlob } from "@vercel/blob";
import mysql from "mysql2/promise";
import Stripe from "stripe";
import {
  CANONICAL_ORIGIN,
  CHECKOUT_SUBMIT_MESSAGE,
  DOWNLOAD_LINK_SECONDS,
  EBOOK_CATALOG,
  EBOOK_TAX_CODE,
  type EbookFormat,
  type EbookProduct,
  forSaleProduct,
  receiptDescription,
} from "../shared/ebookCatalog.js";

export const LINK_SECONDS = DOWNLOAD_LINK_SECONDS;
export const BODY_LIMIT = 1024;
export const CHECKOUT_LIMIT = 10;
export const READ_LIMIT = 30;
export const RATE_WINDOW_MS = 60_000;

export interface ChargeLike {
  refunded?: boolean;
  amount_refunded?: number;
  disputed?: boolean;
}

export interface SessionLike {
  id?: string;
  payment_status?: string | null;
  created?: number;
  amount_total?: number | null;
  currency?: string | null;
  customer_details?: { email?: string | null } | null;
  customer_email?: string | null;
  metadata?: Record<string, string> | null;
  payment_intent?:
    | string
    | {
        id?: string;
        status?: string;
        metadata?: Record<string, string> | null;
        latest_charge?: string | ChargeLike | null;
      }
    | null;
}

export type PayState = "paid" | "unpaid" | "refunded" | "disputed" | "expired" | "unavailable";

export interface SaleRow {
  sessionId: string;
  slug: string;
  email: string | null;
  amountTotal: number | null;
  currency: string | null;
}

export interface BlobStream {
  stream: ReadableStream<Uint8Array>;
  size: number;
}

export interface EbookDeps {
  now: () => number;
  getStripe: () => Stripe | null;
  readBlob: (pathname: string) => Promise<BlobStream | null>;
  recordSale: (row: SaleRow) => Promise<void>;
}

export const PURCHASE_UPSERT_SQL =
  "INSERT INTO purchases (sessionId, slug, email, amountTotal, currency) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE slug = VALUES(slug), amountTotal = VALUES(amountTotal), currency = VALUES(currency)";

const hits = new Map<string, number[]>();

let testDeps: Partial<EbookDeps> | null = null;

export function setEbookDepsForTests(next: Partial<EbookDeps> | null): void {
  testDeps = next;
  hits.clear();
}

export function storeEnabled(): boolean {
  return process.env.EBOOK_STORE_ENABLED === "true";
}

export function accessDays(): number {
  const raw = Number(process.env.EBOOK_ACCESS_DAYS ?? "90");
  if (!Number.isFinite(raw) || raw < 1) return 90;
  return Math.floor(raw);
}

export function linkSecret(): string {
  return process.env.EBOOK_LINK_SECRET?.trim() ?? "";
}

function liveStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim() ?? "";
  if (!key.startsWith("sk_") && !key.startsWith("rk_")) return null;
  return new Stripe(key);
}

async function liveReadBlob(pathname: string): Promise<BlobStream | null> {
  const token = process.env.EBOOK_BLOB_READ_WRITE_TOKEN?.trim();
  if (!token) return null;
  const result = await getBlob(pathname, { access: "private", token, useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  return { stream: result.stream, size: result.blob.size };
}

async function liveRecordSale(row: SaleRow): Promise<void> {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return;
  const conn = await mysql.createConnection(url);
  try {
    await conn.execute(
      `CREATE TABLE IF NOT EXISTS purchases (
        id INT AUTO_INCREMENT PRIMARY KEY,
        sessionId VARCHAR(255) NOT NULL UNIQUE,
        slug VARCHAR(191) NOT NULL,
        email VARCHAR(320),
        amountTotal INT,
        currency VARCHAR(12),
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
    );
    await conn.execute(PURCHASE_UPSERT_SQL, [row.sessionId, row.slug, row.email, row.amountTotal, row.currency]);
  } finally {
    await conn.end();
  }
}

export function ebookDeps(): EbookDeps {
  return {
    now: () => Date.now(),
    getStripe: liveStripe,
    readBlob: liveReadBlob,
    recordSale: liveRecordSale,
    ...testDeps,
  };
}

export function logEbook(fields: Record<string, string | number | boolean | null>): void {
  const safe: Record<string, string | number | boolean | null> = { source: "ebook" };
  for (const [key, value] of Object.entries(fields)) {
    if (key === "email" || key === "token" || key === "key" || key === "secret") continue;
    safe[key] = value;
  }
  console.log(JSON.stringify(safe));
}

export function newOrderId(): string {
  return randomBytes(16).toString("hex");
}

export function isOrderId(value: string): boolean {
  return /^[a-f0-9]{32}$/.test(value);
}

export function isSessionId(value: string): boolean {
  return /^cs_(test|live)_[A-Za-z0-9]+$/.test(value) && value.length < 256;
}

export function allowedOrigins(requestUrl: string): string[] {
  const list = new Set<string>([CANONICAL_ORIGIN]);
  for (const part of (process.env.EBOOK_ALLOWED_ORIGINS ?? "").split(",")) {
    const origin = part.trim().replace(/\/$/, "");
    if (origin) list.add(origin);
  }
  try {
    const origin = new URL(requestUrl).origin;
    const host = new URL(origin).hostname;
    if (new URL(origin).protocol === "https:" && host.endsWith(".vercel.app")) list.add(origin);
  } catch {
    /* request URL was not absolute */
  }
  return Array.from(list);
}

/** The origin the buyer will return to. Never x-forwarded-host. */
export function checkoutOrigin(request: Request): string | null {
  const origin = request.headers.get("origin")?.trim().replace(/\/$/, "") ?? "";
  if (!origin || !allowedOrigins(request.url).includes(origin)) return null;
  return origin;
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const raw = (forwarded ? forwarded.split(",")[0] : request.headers.get("x-real-ip")) ?? "unknown";
  const ip = raw.trim().slice(0, 80);
  return ip || "unknown";
}

/** True when the request is still inside the limit. */
export function allowRate(bucket: string, limit: number, now: number): boolean {
  const prev = (hits.get(bucket) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (prev.length >= limit) {
    hits.set(bucket, prev);
    return false;
  }
  prev.push(now);
  hits.set(bucket, prev);
  return true;
}

export function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch] ?? ch);
}

export function htmlPage(status: number, title: string, body: string): Response {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<title>${escapeHtml(title)}</title>
</head>
<body>
<main>
<h1>${escapeHtml(title)}</h1>
<p>${escapeHtml(body)}</p>
</main>
</body>
</html>`;
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function readLimitedBody(request: Request): Promise<{ ok: true; text: string } | { ok: false; status: number }> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > BODY_LIMIT) return { ok: false, status: 413 };
  const text = await request.text();
  if (text.length > BODY_LIMIT) return { ok: false, status: 413 };
  return { ok: true, text };
}

/**
 * A price field that does not match the catalog is refused. A body with only
 * the product id is the normal request. The server still uses the catalog.
 */
export function priceTampered(body: Record<string, unknown>, product: EbookProduct): boolean {
  if ("priceCents" in body && body.priceCents !== product.priceCents) return true;
  if ("price" in body && body.price !== product.priceCents && body.price !== product.priceCents / 100) return true;
  if ("amount" in body && body.amount !== product.priceCents) return true;
  if ("unit_amount" in body && body.unit_amount !== product.priceCents) return true;
  if ("currency" in body && body.currency !== product.currency) return true;
  return false;
}

export function signDownloadToken(secret: string, sid: string, fmt: EbookFormat, exp: number): string {
  if (!secret) throw new Error("EBOOK_LINK_SECRET is not set");
  const payload = Buffer.from(JSON.stringify({ sid, fmt, exp }), "utf8").toString("base64url");
  const sig = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyDownloadToken(
  secret: string,
  token: string,
  now: number,
): { ok: true; sid: string; fmt: EbookFormat; exp: number } | { ok: false } {
  if (!secret || token.length > 2000) return { ok: false };
  const dot = token.indexOf(".");
  if (dot < 1 || token.indexOf(".", dot + 1) !== -1) return { ok: false };
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = createHmac("sha256", secret).update(payload).digest("base64url");
  const got = Buffer.from(sig);
  const want = Buffer.from(expected);
  if (got.length !== want.length || !timingSafeEqual(got, want)) return { ok: false };
  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return { ok: false };
  }
  if (!parsed || typeof parsed !== "object") return { ok: false };
  const row = parsed as { sid?: unknown; fmt?: unknown; exp?: unknown };
  if (typeof row.sid !== "string" || !isSessionId(row.sid)) return { ok: false };
  if (row.fmt !== "epub" && row.fmt !== "pdf") return { ok: false };
  if (typeof row.exp !== "number" || !Number.isFinite(row.exp) || row.exp <= now) return { ok: false };
  return { ok: true, sid: row.sid, fmt: row.fmt, exp: row.exp };
}

function chargeOf(session: SessionLike): ChargeLike | null {
  const pi = session.payment_intent;
  if (!pi || typeof pi === "string") return null;
  const charge = pi.latest_charge;
  if (!charge || typeof charge === "string") return null;
  return charge;
}

export function payState(session: SessionLike, nowMs: number): PayState {
  if (session.metadata?.kind !== "ebook") return "unpaid";
  const product = forSaleProduct(String(session.metadata?.product ?? ""));
  if (!product) return "unpaid";
  if (session.payment_status !== "paid") return "unpaid";
  const pi = session.payment_intent;
  if (!pi || typeof pi === "string" || pi.status !== "succeeded") return "unavailable";
  const charge = chargeOf(session);
  if (!charge) return "unavailable";
  if (charge.refunded === true || (charge.amount_refunded ?? 0) > 0) return "refunded";
  if (charge.disputed === true) return "disputed";
  if (typeof session.created !== "number") return "unavailable";
  const ageSeconds = nowMs / 1000 - session.created;
  if (ageSeconds > accessDays() * 86_400) return "expired";
  return "paid";
}

export function sessionProduct(session: SessionLike): EbookProduct | undefined {
  return forSaleProduct(String(session.metadata?.product ?? ""));
}

export async function retrievePaidSession(stripe: Stripe, sessionId: string): Promise<SessionLike> {
  return stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["payment_intent.latest_charge"],
  });
}

export async function sessionForOrder(stripe: Stripe, order: string): Promise<SessionLike | null> {
  const found = await stripe.paymentIntents.search({
    query: `metadata['order']:'${order}' AND metadata['kind']:'ebook'`,
    limit: 1,
    expand: ["data.latest_charge"],
  });
  const pi = found.data[0];
  if (!pi) return null;
  const listed = await stripe.checkout.sessions.list({ payment_intent: pi.id, limit: 1 });
  const id = listed.data[0]?.id;
  if (!id) return null;
  return retrievePaidSession(stripe, id);
}

export function fileUrl(fmt: EbookFormat, token: string): string {
  return `/api/ebook/file?t=${encodeURIComponent(token)}`;
}

export function issueLinks(session: SessionLike, secret: string, now: number): { format: EbookFormat; label: string; url: string }[] {
  const product = sessionProduct(session);
  if (!product || !session.id) return [];
  const exp = now + LINK_SECONDS * 1000;
  return (["epub", "pdf"] as const).map((fmt) => ({
    format: fmt,
    label: product.files[fmt].label,
    url: fileUrl(fmt, signDownloadToken(secret, session.id as string, fmt, exp)),
  }));
}

export function checkoutParams(origin: string, order: string, productId: string, product: EbookProduct): Stripe.Checkout.SessionCreateParams {
  const meta = { kind: "ebook", product: productId, order };
  return {
    mode: "payment",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: product.currency,
          unit_amount: product.priceCents,
          product_data: {
            name: product.checkoutName,
            description: product.checkoutDescription,
            tax_code: EBOOK_TAX_CODE,
          },
        },
      },
    ],
    success_url: `${origin}${product.thanksPage}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}${product.bookPage}`,
    metadata: meta,
    payment_intent_data: {
      description: receiptDescription(origin, order, product),
      metadata: meta,
    },
    custom_text: { submit: { message: CHECKOUT_SUBMIT_MESSAGE } },
    billing_address_collection: "required",
    allow_promotion_codes: false,
    automatic_tax: { enabled: true },
  };
}

export function isStripeCheckoutUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname === "checkout.stripe.com";
  } catch {
    return false;
  }
}

export function statusBody(): { enabled: boolean; products: Record<string, { priceCents: number; available: boolean }> } {
  const products: Record<string, { priceCents: number; available: boolean }> = {};
  for (const [id, product] of Object.entries(EBOOK_CATALOG)) {
    products[id] = { priceCents: product.priceCents, available: product.forSale };
  }
  return { enabled: storeEnabled(), products };
}

export const EXPIRED_TITLE = "This link has expired";
export const EXPIRED_BODY = "Open the thank-you page again to get a new one.";
export const REFUNDED_TITLE = "This purchase was refunded";
export const REFUNDED_BODY = "Downloads are turned off for a refunded purchase. If this is a mistake, write to Pastorjbell206@gmail.com.";
export const DISPUTED_TITLE = "Downloads are turned off";
export const DISPUTED_BODY = "This payment is in dispute, so the files are not available. If this is a mistake, write to Pastorjbell206@gmail.com.";
export const WINDOW_TITLE = "This page has expired";
export function windowBody(): string {
  return `The download address works for ${accessDays()} days after you pay. If you still need the files, write to Pastorjbell206@gmail.com.`;
}
