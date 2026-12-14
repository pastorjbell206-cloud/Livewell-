/**
 * The buy box is absent until the store flag is on, and a failed checkout
 * tells the reader nothing was charged.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import EbookBuyBox, { CHECKOUT_ERROR } from "./EbookBuyBox";
import { resetEbookStoreCache } from "@/lib/ebookStore";

function status(enabled: boolean) {
  return new Response(
    JSON.stringify({ enabled, products: { "blind-spots": { priceCents: 699, available: true } } }),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
}

afterEach(() => {
  resetEbookStoreCache();
  vi.unstubAllGlobals();
});

describe("EbookBuyBox", () => {
  it("renders nothing when the store is off", async () => {
    const fetch = vi.fn(async () => status(false));
    vi.stubGlobal("fetch", fetch);
    const view = render(<EbookBuyBox product="blind-spots" />);
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    expect(view.container.querySelector("button")).toBeNull();
    expect(view.container.textContent).not.toContain("Buy the ebook");
  });

  it("shows the buy button when the store is on, and the checkout error when Stripe does not open", async () => {
    const fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/ebook/status")) return status(true);
      return new Response(JSON.stringify({ error: "no" }), { status: 502 });
    });
    vi.stubGlobal("fetch", fetch);
    render(<EbookBuyBox product="blind-spots" tone="charcoal" />);
    const button = await screen.findByRole("button", { name: "Buy the ebook, $6.99" });
    expect(screen.getByText("$6.99. You get the EPUB and the PDF.")).toBeInTheDocument();
    fireEvent.click(button);
    expect(await screen.findByRole("alert")).toHaveTextContent(CHECKOUT_ERROR);
    const calls = fetch.mock.calls as unknown as [RequestInfo | URL, RequestInit?][];
    const checkoutCall = calls.find(([url]) => String(url).includes("/api/ebook/checkout"));
    expect(checkoutCall?.[1]).toMatchObject({ method: "POST", body: JSON.stringify({ product: "blind-spots" }) });
  });
});
