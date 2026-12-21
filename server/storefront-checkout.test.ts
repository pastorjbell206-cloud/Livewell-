/**
 * Storefront checkout is staged in both runtimes. Stripe is mocked so a
 * mistake that reached Checkout would show up as a call. It must not.
 */
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import superjson from "superjson";
import { STOREFRONT_CHECKOUT_STAGED_MESSAGE } from "@shared/storefrontCheckout";

const { create } = vi.hoisted(() => ({ create: vi.fn() }));

vi.mock("stripe", () => ({
  default: class FakeStripe {
    checkout = { sessions: { create } };
  },
}));

type Handler = (req: unknown, res: unknown) => Promise<unknown>;

describe("storefront checkout stays staged", () => {
  let handler: Handler;

  beforeAll(async () => {
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_made_up_for_storefront");
    handler = ((await import("../api/index")) as unknown as { default: Handler }).default;
  }, 60_000);

  beforeEach(() => {
    create.mockReset();
    create.mockResolvedValue({ id: "cs_test_store", url: "https://checkout.stripe.com/c/pay/cs_test_store" });
  });

  async function prod(input: unknown) {
    let status = 0;
    let body = "";
    const res = {
      setHeader: () => res,
      status: (s: number) => {
        status = s;
        return res;
      },
      send: (b: string) => {
        body = b;
        return res;
      },
      json: (b: unknown) => {
        body = JSON.stringify(b);
        return res;
      },
      end: () => res,
    };
    await handler(
      {
        method: "POST",
        url: "/api/trpc/storefront.createCheckout?batch=1",
        headers: { host: "readlivewell.com", "x-forwarded-proto": "https" },
        query: {},
        body: { "0": { json: input } },
      },
      res,
    );
    const parsed = JSON.parse(body);
    return {
      status,
      data: parsed[0]?.result ? superjson.deserialize(parsed[0].result.data) : undefined,
      error: parsed[0]?.error as { message?: string } | undefined,
    };
  }

  it("refuses in production and in dev, and does not call Stripe", async () => {
    const refused = await prod({ slug: "addiction-and-recovery", tier: "individual" });
    expect(refused.status).toBe(400);
    expect(refused.error?.message).toBe(STOREFRONT_CHECKOUT_STAGED_MESSAGE);
    expect(create).not.toHaveBeenCalled();

    const { appRouter } = await import("./routers");
    const caller = appRouter.createCaller({
      req: { headers: { host: "localhost:3000" }, protocol: "http" },
      res: {},
      user: null,
    } as never);
    await expect(caller.storefront.createCheckout({ slug: "addiction-and-recovery", tier: "church" })).rejects.toThrow(
      STOREFRONT_CHECKOUT_STAGED_MESSAGE,
    );
    expect(create).not.toHaveBeenCalled();
  });
});
