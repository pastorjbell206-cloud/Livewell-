/**
 * What production does with a sale: a file is released only once the money is
 * in, and a sale the database could not take is asked for again. Stripe is
 * mocked; nothing is charged and nothing leaves the machine.
 */
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { retrieve, constructEvent } = vi.hoisted(() => ({ retrieve: vi.fn(), constructEvent: vi.fn() }));
vi.mock("stripe", () => ({
  default: class FakeStripe {
    checkout = { sessions: { retrieve } };
    webhooks = { constructEvent };
  },
}));

type Handler = (req: unknown, res: unknown) => Promise<unknown>;
let handler: Handler;

beforeAll(async () => {
  vi.stubEnv("DATABASE_URL", "");
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_made_up_for_sales");
  vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_made_up");
  handler = ((await import("../api/index")) as unknown as { default: Handler }).default;
}, 60_000);

beforeEach(() => {
  retrieve.mockReset();
  constructEvent.mockReset();
});

async function call(req: Record<string, unknown>): Promise<number> {
  let status = 0;
  const res = {
    setHeader: () => res,
    status: (s: number) => {
      status = s;
      return res;
    },
    send: () => res,
    json: () => res,
    end: () => res,
  };
  await handler({ headers: { host: "readlivewell.com" }, query: {}, ...req }, res);
  return status;
}

const session = (payment_status: string) => ({
  id: "cs_1",
  status: "complete",
  payment_status,
  metadata: { kind: "storefront", slug: "anxiety" },
});

describe("the paid file", () => {
  const get = () => call({ method: "GET", url: "/api/storefront/pdf?session_id=cs_1", query: { session_id: "cs_1" } });

  it("is refused while a payment is still on its way", async () => {
    retrieve.mockResolvedValue(session("unpaid"));
    expect(await get()).toBe(402);
  });

  it("is let through once it is paid (there is no file store here, so the next step fails)", async () => {
    retrieve.mockResolvedValue(session("paid"));
    expect(await get()).toBe(500);
  });
});

describe("the Stripe webhook", () => {
  const post = (headers: Record<string, string> = { "stripe-signature": "t=1,v1=x" }) =>
    call({
      method: "POST",
      url: "/api/stripe/webhook",
      headers: { host: "readlivewell.com", ...headers },
      rawBody: Buffer.from("{}"),
      body: {},
    });
  const event = { type: "checkout.session.completed", data: { object: { id: "cs_1" } } };

  it("refuses an event with no signature, or a wrong one", async () => {
    expect(await post({})).toBe(400);
    constructEvent.mockImplementation(() => {
      throw new Error("bad");
    });
    expect(await post()).toBe(400);
    expect(retrieve).not.toHaveBeenCalled();
  });

  it("asks for a paid sale again when it could not be written down", async () => {
    constructEvent.mockReturnValue(event);
    retrieve.mockResolvedValue(session("paid"));
    expect(await post()).toBe(500);
  });

  it("records nothing for a checkout that is not paid yet", async () => {
    constructEvent.mockReturnValue(event);
    retrieve.mockResolvedValue(session("unpaid"));
    expect(await post()).toBe(200);
  });
});
