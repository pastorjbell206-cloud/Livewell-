/**
 * Blind Spots direct sale. Stripe and Blob are mocked. The price, the
 * signature check, the refund check, and the store flag are the contract.
 */
import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Stripe from "stripe";
import { EBOOK_CATALOG, EBOOK_TAX_CODE, CHECKOUT_SUBMIT_MESSAGE } from "../shared/ebookCatalog";
import {
  DISPUTED_TITLE,
  EXPIRED_TITLE,
  PURCHASE_UPSERT_SQL,
  REFUNDED_TITLE,
  type SessionLike,
  isStripeCheckoutUrl,
  payState,
  setEbookDepsForTests,
  signDownloadToken,
  verifyDownloadToken,
} from "../api/_ebookLib";
import { POST as checkout } from "../api/ebook/checkout";
import { GET as file } from "../api/ebook/file";
import { GET as links } from "../api/ebook/links";
import { GET as status } from "../api/ebook/status";
import { POST as webhook } from "../api/ebook/webhook";

const NOW = Date.parse("2026-12-14T18:00:00.000Z");
const ORIGIN = "https://www.livewellbyjamesbell.co";
const SID = "cs_test_paidblindspots01";
const ORDER = "ab".repeat(16);
const SECRET = "test-link-secret";
const WHSEC = "whsec_test_secret_value";

const real = new Stripe("sk_test_ebook_store_tests");
const retrieve = vi.fn();
const create = vi.fn();
const list = vi.fn();
const search = vi.fn();
const piRetrieve = vi.fn();
const recordSale = vi.fn(async () => undefined);
const readBlob = vi.fn();

function paidSession(over: Partial<SessionLike> = {}): SessionLike {
  return {
    id: SID,
    payment_status: "paid",
    created: Math.floor(NOW / 1000) - 60,
    amount_total: 755,
    currency: "usd",
    customer_details: { email: "buyer@example.com" },
    metadata: { kind: "ebook", product: "blind-spots", order: ORDER },
    payment_intent: {
      id: "pi_test_paidblindspots",
      status: "succeeded",
      latest_charge: { refunded: false, amount_refunded: 0, disputed: false },
    },
    ...over,
  };
}

function installDeps() {
  setEbookDepsForTests({
    now: () => NOW,
    getStripe: () =>
      ({
        webhooks: real.webhooks,
        checkout: { sessions: { retrieve, create, list } },
        paymentIntents: { search, retrieve: piRetrieve },
      }) as unknown as Stripe,
    recordSale,
    readBlob,
  });
}

beforeEach(() => {
  vi.stubEnv("EBOOK_STORE_ENABLED", "true");
  vi.stubEnv("EBOOK_LINK_SECRET", SECRET);
  vi.stubEnv("STRIPE_EBOOK_WEBHOOK_SECRET", WHSEC);
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_ebook_store_tests");
  vi.stubEnv("EBOOK_ACCESS_DAYS", "90");
  vi.stubEnv("EBOOK_ALLOWED_ORIGINS", "");
  retrieve.mockReset();
  create.mockReset();
  list.mockReset();
  search.mockReset();
  piRetrieve.mockReset();
  recordSale.mockReset();
  readBlob.mockReset();
  recordSale.mockResolvedValue(undefined);
  create.mockResolvedValue({ url: "https://checkout.stripe.com/c/pay/cs_test_new" });
  retrieve.mockResolvedValue(paidSession());
  installDeps();
});

afterEach(() => {
  setEbookDepsForTests(null);
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

function post(body: unknown, origin: string | null = ORIGIN, host = "www.livewellbyjamesbell.co") {
  const headers = new Headers({ "content-type": "application/json", "x-forwarded-host": "evil.example" });
  if (origin) headers.set("origin", origin);
  return checkout(
    new Request(`https://${host}/api/ebook/checkout`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    }),
  );
}

describe("catalog", () => {
  it("sells only Blind Spots, at 699 cents, from the private paths", () => {
    expect(Object.keys(EBOOK_CATALOG)).toEqual(["blind-spots"]);
    const book = EBOOK_CATALOG["blind-spots"];
    expect(book.forSale).toBe(true);
    expect(book.priceCents).toBe(699);
    expect(book.currency).toBe("usd");
    expect(book.files.epub.blobPath).toBe("ebooks/blind-spots/Blind-Spots_James-C-Bell.epub");
    expect(book.files.pdf.blobPath).toBe("ebooks/blind-spots/Blind-Spots_James-C-Bell.pdf");
    expect(book.files.epub.downloadName).toBe("Blind-Spots_James-C-Bell.epub");
    expect(book.files.pdf.contentType).toBe("application/pdf");
    expect(EBOOK_TAX_CODE).toBe("txcd_10302000");
  });
});

describe("download tokens", () => {
  it("signs and verifies, and rejects expiry, tamper, a swapped session, and a bad format", () => {
    const token = signDownloadToken(SECRET, SID, "epub", NOW + 60_000);
    expect(verifyDownloadToken(SECRET, token, NOW)).toEqual({ ok: true, sid: SID, fmt: "epub", exp: NOW + 60_000 });
    expect(verifyDownloadToken(SECRET, token, NOW + 60_000).ok).toBe(false);

    const flipped = `${token.slice(0, -1)}${token.endsWith("a") ? "b" : "a"}`;
    expect(verifyDownloadToken(SECRET, flipped, NOW).ok).toBe(false);

    const [payload, sig] = token.split(".");
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { sid: string; fmt: string; exp: number };
    decoded.sid = "cs_test_someoneelse0001";
    const swapped = `${Buffer.from(JSON.stringify(decoded)).toString("base64url")}.${sig}`;
    expect(verifyDownloadToken(SECRET, swapped, NOW).ok).toBe(false);

    const mobi = Buffer.from(JSON.stringify({ sid: SID, fmt: "mobi", exp: NOW + 60_000 })).toString("base64url");
    const mobiSig = createHmac("sha256", SECRET).update(mobi).digest("base64url");
    expect(verifyDownloadToken(SECRET, `${mobi}.${mobiSig}`, NOW).ok).toBe(false);
  });
});

describe("pay state", () => {
  it("treats a refund, a partial refund, a dispute, and an old sale as closed", () => {
    expect(payState(paidSession(), NOW)).toBe("paid");
    expect(payState(paidSession({ amount_total: 699 }), NOW)).toBe("paid");
    const refunded = paidSession();
    (refunded.payment_intent as { latest_charge: { refunded: boolean } }).latest_charge.refunded = true;
    expect(payState(refunded, NOW)).toBe("refunded");
    const partial = paidSession();
    (partial.payment_intent as { latest_charge: { amount_refunded: number } }).latest_charge.amount_refunded = 100;
    expect(payState(partial, NOW)).toBe("refunded");
    const disputed = paidSession();
    (disputed.payment_intent as { latest_charge: { disputed: boolean } }).latest_charge.disputed = true;
    expect(payState(disputed, NOW)).toBe("disputed");
    expect(payState(paidSession({ created: Math.floor(NOW / 1000) - 91 * 86_400 }), NOW)).toBe("expired");
    expect(payState(paidSession({ metadata: { kind: "gift", product: "blind-spots", order: ORDER } }), NOW)).toBe("unpaid");
  });
});

describe("status and checkout", () => {
  it("hides the store and refuses checkout when the flag is off", async () => {
    vi.stubEnv("EBOOK_STORE_ENABLED", "");
    const off = await status();
    expect(off.headers.get("cache-control")).toContain("no-store");
    expect(await off.json()).toEqual({ enabled: false, products: { "blind-spots": { priceCents: 699, available: true } } });
    const refused = await post({ product: "blind-spots" });
    expect(refused.status).toBe(503);
    expect(create).not.toHaveBeenCalled();
  });

  it("shows the price when the flag is on", async () => {
    const on = await status();
    expect(await on.json()).toMatchObject({ enabled: true, products: { "blind-spots": { priceCents: 699, available: true } } });
  });

  it("refuses an unknown book, the other two titles, and a tampered price, and creates no session", async () => {
    for (const product of ["a-higher-allegiance", "why-believe", "believe", "nope"]) {
      const res = await post({ product });
      expect(res.status, product).toBe(400);
    }
    const tampered = await post({ product: "blind-spots", priceCents: 100 });
    expect(tampered.status).toBe(400);
    const currency = await post({ product: "blind-spots", currency: "eur" });
    expect(currency.status).toBe(400);
    expect(create).not.toHaveBeenCalled();
  });

  it("creates a Checkout Session at the catalog price, with tax, and ignores a forwarded host", async () => {
    const res = await post({ product: "blind-spots", priceCents: 699 });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { url: string };
    expect(isStripeCheckoutUrl(body.url)).toBe(true);
    expect(body.url.startsWith("https://checkout.stripe.com/")).toBe(true);
    const params = create.mock.calls[0][0];
    expect(params.mode).toBe("payment");
    expect(params.automatic_tax).toEqual({ enabled: true });
    expect(params.billing_address_collection).toBe("required");
    expect(params.allow_promotion_codes).toBe(false);
    expect(params.line_items[0].price_data.unit_amount).toBe(699);
    expect(params.line_items[0].price_data.currency).toBe("usd");
    expect(params.line_items[0].price_data.product_data.name).toBe("Blind Spots (ebook: EPUB and PDF)");
    expect(params.line_items[0].price_data.product_data.tax_code).toBe(EBOOK_TAX_CODE);
    expect(params.success_url.startsWith(`${ORIGIN}/books/blind-spots/thanks?session_id=`)).toBe(true);
    expect(params.cancel_url).toBe(`${ORIGIN}/books/blind-spots`);
    expect(params.success_url).not.toContain("evil.example");
    expect(params.metadata).toMatchObject({ kind: "ebook", product: "blind-spots" });
    expect(params.payment_intent_data.metadata.order).toMatch(/^[a-f0-9]{32}$/);
    expect(params.payment_intent_data.description).toContain(`/books/blind-spots/thanks?o=${params.metadata.order}`);
    expect(params.custom_text.submit.message).toBe(CHECKOUT_SUBMIT_MESSAGE);
    expect(create.mock.calls[0][1].idempotencyKey).toBe(params.metadata.order);
  });

  it("refuses a foreign origin and a body over 1 KB", async () => {
    expect((await post({ product: "blind-spots" }, "https://evil.example")).status).toBe(403);
    expect((await post({ product: "blind-spots" }, null)).status).toBe(403);
    const huge = await checkout(
      new Request(`${ORIGIN}/api/ebook/checkout`, {
        method: "POST",
        headers: { origin: ORIGIN, "content-type": "application/json" },
        body: JSON.stringify({ product: "blind-spots", note: "x".repeat(2000) }),
      }),
    );
    expect(huge.status).toBe(413);
    expect(create).not.toHaveBeenCalled();
  });

  it("does not return a URL that is not Stripe Checkout", async () => {
    create.mockResolvedValue({ url: "https://evil.example/phish" });
    const res = await post({ product: "blind-spots" });
    expect(res.status).toBe(502);
    const body = (await res.json()) as { url?: string };
    expect(body.url).toBeUndefined();
  });
});

describe("links and files", () => {
  it("returns two links for a paid session, including one whose total includes tax", async () => {
    const res = await links(new Request(`${ORIGIN}/api/ebook/links?session_id=${SID}`));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string; expiresInSeconds: number; files: { format: string; url: string }[] };
    expect(body.status).toBe("paid");
    expect(body.expiresInSeconds).toBe(600);
    expect(body.files.map((f) => f.format)).toEqual(["epub", "pdf"]);
    expect(body.files[0].url.startsWith("/api/ebook/file?t=")).toBe(true);
  });

  it("reports a refund and an expired access window", async () => {
    const refunded = paidSession();
    (refunded.payment_intent as { latest_charge: { refunded: boolean } }).latest_charge.refunded = true;
    retrieve.mockResolvedValue(refunded);
    const res = await links(new Request(`${ORIGIN}/api/ebook/links?session_id=${SID}`));
    expect(res.status).toBe(403);
    expect(await res.json()).toMatchObject({ status: "refunded" });

    retrieve.mockResolvedValue(paidSession({ created: Math.floor(NOW / 1000) - 91 * 86_400 }));
    const old = await links(new Request(`${ORIGIN}/api/ebook/links?session_id=${SID}`));
    expect(old.status).toBe(410);
  });

  it("resolves a receipt order id through Stripe search", async () => {
    search.mockResolvedValue({ data: [{ id: "pi_test_paidblindspots", status: "succeeded" }] });
    list.mockResolvedValue({ data: [{ id: SID }] });
    const res = await links(new Request(`${ORIGIN}/api/ebook/links?o=${ORDER}`));
    expect(res.status).toBe(200);
    expect(search).toHaveBeenCalled();
    expect(String(search.mock.calls[0][0].query)).toContain(ORDER);
  });

  it("streams a paid file and rejects an expired token, a tampered token, and a refund", async () => {
    const token = signDownloadToken(SECRET, SID, "pdf", NOW + 60_000);
    readBlob.mockResolvedValue({
      stream: new ReadableStream({
        start(controller) {
          controller.enqueue(new TextEncoder().encode("pdf-bytes"));
          controller.close();
        },
      }),
      size: 9,
    });
    const ok = await file(new Request(`${ORIGIN}/api/ebook/file?t=${encodeURIComponent(token)}`));
    expect(ok.status).toBe(200);
    expect(ok.headers.get("content-type")).toBe("application/pdf");
    expect(ok.headers.get("content-disposition")).toBe('attachment; filename="Blind-Spots_James-C-Bell.pdf"');
    expect(ok.headers.get("cache-control")).toContain("no-store");
    expect(ok.headers.get("x-content-type-options")).toBe("nosniff");
    expect(ok.headers.get("x-robots-tag")).toBe("noindex");
    expect(await ok.text()).toBe("pdf-bytes");
    expect(readBlob).toHaveBeenCalledWith("ebooks/blind-spots/Blind-Spots_James-C-Bell.pdf");

    const expired = signDownloadToken(SECRET, SID, "pdf", NOW - 1);
    const old = await file(new Request(`${ORIGIN}/api/ebook/file?t=${encodeURIComponent(expired)}`));
    expect(old.status).toBe(410);
    expect(await old.text()).toContain(EXPIRED_TITLE);

    const bad = await file(new Request(`${ORIGIN}/api/ebook/file?t=${encodeURIComponent(`${token.slice(0, -1)}x`)}`));
    expect(bad.status).toBe(410);

    const refunded = paidSession();
    (refunded.payment_intent as { latest_charge: { refunded: boolean } }).latest_charge.refunded = true;
    retrieve.mockResolvedValue(refunded);
    const blocked = await file(new Request(`${ORIGIN}/api/ebook/file?t=${encodeURIComponent(token)}`));
    expect(blocked.status).toBe(403);
    expect(await blocked.text()).toContain(REFUNDED_TITLE);

    const disputed = paidSession();
    (disputed.payment_intent as { latest_charge: { disputed: boolean } }).latest_charge.disputed = true;
    retrieve.mockResolvedValue(disputed);
    const dispute = await file(new Request(`${ORIGIN}/api/ebook/file?t=${encodeURIComponent(token)}`));
    expect(await dispute.text()).toContain(DISPUTED_TITLE);
  });
});

describe("webhook", () => {
  function payload(type: string, object: Record<string, unknown>): string {
    return JSON.stringify({
      id: "evt_test_ebook",
      object: "event",
      api_version: "2024-06-20",
      created: Math.floor(NOW / 1000),
      type,
      livemode: false,
      pending_webhooks: 1,
      request: { id: null, idempotency_key: null },
      data: { object },
    });
  }

  function signed(body: string, header?: string) {
    const signature =
      header ??
      real.webhooks.generateTestHeaderString({
        payload: body,
        secret: WHSEC,
      });
    return new Request(`${ORIGIN}/api/ebook/webhook`, {
      method: "POST",
      headers: { "stripe-signature": signature, "content-type": "application/json" },
      body,
    });
  }

  it("rejects a bad signature and accepts a good one, without logging the email", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    const bad = await webhook(signed(payload("checkout.session.completed", { id: SID, metadata: { kind: "ebook" } }), "t=1,v1=deadbeef"));
    expect(bad.status).toBe(400);
    expect(recordSale).not.toHaveBeenCalled();

    const body = payload("checkout.session.completed", {
      id: SID,
      object: "checkout.session",
      metadata: { kind: "ebook", product: "blind-spots", order: ORDER },
    });
    const good = await webhook(signed(body));
    expect(good.status).toBe(200);
    expect(recordSale).toHaveBeenCalledTimes(1);
    expect(recordSale.mock.calls[0][0]).toMatchObject({ sessionId: SID, slug: "blind-spots", email: "buyer@example.com", amountTotal: 755 });
    expect(PURCHASE_UPSERT_SQL).toContain("ON DUPLICATE KEY UPDATE");
    const lines = log.mock.calls.map((call) => String(call[0]));
    expect(lines.some((line) => line.includes("buyer@example.com"))).toBe(false);
    expect(lines.some((line) => line.includes(ORDER))).toBe(true);

    const again = await webhook(signed(body));
    expect(again.status).toBe(200);
    expect(recordSale).toHaveBeenCalledTimes(2);
    expect(recordSale.mock.calls[1][0].sessionId).toBe(SID);
  });

  it("ignores gifts and records a refund only as a log", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    const gift = payload("checkout.session.completed", { id: "cs_test_gift0001", metadata: { kind: "gift" } });
    expect((await webhook(signed(gift))).status).toBe(200);
    expect(recordSale).not.toHaveBeenCalled();

    const refund = payload("charge.refunded", {
      id: "ch_test_1",
      object: "charge",
      amount: 699,
      metadata: { kind: "ebook", product: "blind-spots", order: ORDER },
      payment_intent: "pi_test_paidblindspots",
    });
    expect((await webhook(signed(refund))).status).toBe(200);
    expect(recordSale).not.toHaveBeenCalled();
    expect(log.mock.calls.map((call) => String(call[0])).some((line) => line.includes("refunded"))).toBe(true);

    const other = payload("customer.created", { id: "cus_1", object: "customer" });
    expect((await webhook(signed(other))).status).toBe(200);
  });
});
