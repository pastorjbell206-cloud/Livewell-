/**
 * The Blind Spots church kit: the approved page, the free sample, and no checkout.
 */
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/harness";
import BlindSpotsKit from "./BlindSpotsKit";
import BlindSpotsKitSample from "./BlindSpotsKitSample";

describe("Blind Spots church study kit", () => {
  it("shows the prices, the licensing line, and the free sample, with no checkout", () => {
    const { container } = renderWithProviders(<BlindSpotsKit />);
    const text = container.textContent ?? "";
    expect(text).toContain("$149 per congregation");
    expect(text).toContain("$79 for churches under 100");
    expect(text).toContain("The kit opens for licensing in January 2027.");
    expect(text).not.toContain("average weekly attendance");
    expect(text).not.toMatch(/\[[A-Za-z]/);
    expect(text).not.toMatch(/VERIFY|JB DECISION|Full terms coming soon|Buy now|Add to cart|Checkout|testimonial/i);
    expect(text).not.toMatch(/\u2014/);
    expect(text).not.toContain("Tell me when the sample is ready");
    expect(text).not.toContain("The Session 1 sample is not public yet.");
    expect(container.querySelector('a[href="/books/blind-spots-kit/sample"]')).toBeTruthy();
    expect(container.querySelector('a[href="/downloads/blind-spots-session-1-sample.pdf"]')).toBeTruthy();
    expect(container.querySelector('a[href*="checkout"], button[name="checkout"]')).toBeNull();
  });
});

describe("Blind Spots Session 1 sample", () => {
  it("renders the leader and participant pages and links the unchanged PDF", () => {
    const { container } = renderWithProviders(<BlindSpotsKitSample />);
    const text = container.textContent ?? "";
    expect(text).toContain("The Idol on the Altar");
    expect(text).toContain("Part 1. For the leader");
    expect(text).toContain("Part 2. For participants");
    expect(text).toContain("The kit opens for licensing in January 2027.");
    expect(text).not.toMatch(/\[[A-Za-z]/);
    expect(text).not.toContain("average weekly attendance");
    expect(container.querySelector('a[href="/downloads/blind-spots-session-1-sample.pdf"]')).toBeTruthy();
    const html = container.innerHTML;
    expect(html).not.toContain("> —");
    expect(html).toContain("incurable—who can understand it?");
  });
});
