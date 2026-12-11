/**
 * The store (James, 2026-12-09: "Paid: buy, then download"). In production
 * (api/index.ts): a checkout for a product takes its price, name and return
 * address from shared/store.ts, never from the page; a paid session gets the
 * EPUB and the PDF from content/store-files/; an unpaid one gets nothing.
 * Every product's files exist and none is public.
 */
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { PRODUCTS, productById, productForFile, checkoutName, STORE_THANKS_PATH } from "@shared/store";

const { create, retrieve } = vi.hoisted(() => ({ create: vi.fn(), retrieve: vi.fn() }));

vi.mock("stripe", () => ({
  default: class FakeStripe {
    checkout = { sessions: { create, retrieve } };
  },
}));

type Handler = (req: unknown, res: unknown) => Promise<unknown>;
const root = path.resolve(__dirname, "..");

describe("the store's products", () => {
  it("sells every listed ebook and booklet, each with a price, both files, and no public copy", () => {
    expect(PRODUCTS.length).toBe(19);
    for (const p of PRODUCTS) {
      expect(p.priceCents, p.id).toBeGreaterThanOrEqual(399);
      for (const href of [p.files.pdf, p.files.epub]) {
        expect(href, p.id).toBeTruthy();
        expect(fs.existsSync(path.join(root, "content/store-files", href!)), href).toBe(true);
        expect(fs.existsSync(path.join(root, "client/public", href!)), href).toBe(false);
      }
      expect(productForFile(p.files.pdf!)?.id).toBe(p.id);
    }
  });

  it("sells the current edition of Love Your Country, Worship Your King, with the paperback coming", () => {
    const p = productById("when-god-bless-america")!;
    expect(p.title).toBe("Love Your Country, Worship Your King");
    expect(p.subtitle).toBe("Christian Patriotism Without Political Idolatry");
    expect(p.priceCents).toBe(899);
    expect(p.printComing).toBe(true);
    expect(p.files.pdf).toBe("/ebook/when-god-bless-america/Love-Your-Country-Worship-Your-King.pdf");
    expect(PRODUCTS.filter((x) => x.printComing).map((x) => x.id)).toEqual(["when-god-bless-america"]);
  });
});

describe("store checkout and download in production", () => {
  let handler: Handler;

  beforeAll(async () => {
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_made_up_for_the_store_tests");
    handler = ((await import("../api/index")) as unknown as { default: Handler }).default;
  }, 60_000);

  afterAll(() => {
    vi.unstubAllEnvs();
  });

  beforeEach(() => {
    create.mockReset();
    retrieve.mockReset();
  });

  async function call(method: string, url: string, query: Record<string, string>, body?: unknown) {
    let status = 0;
    let sent: unknown = null;
    const headers: Record<string, string> = {};
    const res = {
      setHeader: (k: string, v: string) => ((headers[k.toLowerCase()] = v), res),
      status: (s: number) => ((status = s), res),
      send: (b: unknown) => ((sent = b), res),
      json: (b: unknown) => ((sent = b), res),
      end: () => res,
    };
    await handler({ method, url, headers: { host: "www.example.test", "x-forwarded-proto": "https" }, query, body }, res);
    return { status, sent, headers };
  }

  it("opens Stripe Checkout at the book's own price, whatever else the page sends", async () => {
    create.mockResolvedValue({ url: "https://checkout.stripe.com/c/pay/cs_test_x" });
    const out = await call("POST", "/api/checkout", {}, { product: "when-god-bless-america", priceCents: 1, success_url: "https://evil.test" });
    expect(out.status).toBe(200);
    const params = create.mock.calls[0][0];
    expect(params.mode).toBe("payment");
    expect(params.line_items[0].price_data.unit_amount).toBe(899);
    expect(params.line_items[0].price_data.product_data.name).toBe(checkoutName(productById("when-god-bless-america")!));
    expect(params.metadata).toEqual({ kind: "store", product: "when-god-bless-america" });
    expect(params.success_url).toBe(`https://www.example.test${STORE_THANKS_PATH}?session_id={CHECKOUT_SESSION_ID}`);
  });

  it("refuses an unknown product and starts nothing", async () => {
    const out = await call("POST", "/api/checkout", {}, { product: "../../etc/passwd" });
    expect(out.status).toBe(400);
    expect(create).not.toHaveBeenCalled();
  });

  it("gives a paid buyer both files", async () => {
    retrieve.mockResolvedValue({ id: "cs_test_paid", payment_status: "paid", status: "complete", metadata: { kind: "store", product: "when-god-bless-america" } });
    const check = await call("GET", "/api/download", { session_id: "cs_test_paid", check: "1" });
    expect(JSON.parse(String(check.sent))).toMatchObject({ paid: true, title: "Love Your Country, Worship Your King", formats: ["epub", "pdf"] });
    for (const [format, type, file] of [
      ["pdf", "application/pdf", "Love-Your-Country-Worship-Your-King.pdf"],
      ["epub", "application/epub+zip", "Love-Your-Country-Worship-Your-King.epub"],
    ]) {
      const out = await call("GET", "/api/download", { session_id: "cs_test_paid", format });
      expect(out.status, format).toBe(200);
      expect(out.headers["content-type"]).toBe(type);
      expect(out.headers["content-disposition"]).toBe(`attachment; filename="${file}"`);
      const bytes = fs.readFileSync(path.join(root, "content/store-files/ebook/when-god-bless-america", file));
      expect(Buffer.isBuffer(out.sent) && (out.sent as Buffer).equals(bytes), format).toBe(true);
    }
  });

  it("gives an unpaid session nothing", async () => {
    retrieve.mockResolvedValue({ id: "cs_test_open", payment_status: "unpaid", status: "open", metadata: { kind: "store", product: "believe" } });
    const out = await call("GET", "/api/download", { session_id: "cs_test_open", format: "pdf" });
    expect(out.status).toBe(402);
    const check = await call("GET", "/api/download", { session_id: "cs_test_open", check: "1" });
    expect(JSON.parse(String(check.sent))).toMatchObject({ paid: false });
  });
});
