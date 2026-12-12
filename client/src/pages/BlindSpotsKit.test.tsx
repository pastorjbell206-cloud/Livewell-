/**
 * The Blind Spots church kit: prices, no checkout, and a sample signup
 * that also joins the newsletter.
 */
import { describe, expect, it, vi, afterEach } from "vitest";
import { fireEvent } from "@testing-library/react";
import { track as vercelTrack } from "@vercel/analytics";
import { renderWithProviders } from "@/test/harness";
import BlindSpotsKit from "./BlindSpotsKit";

vi.mock("@vercel/analytics", () => ({ track: vi.fn() }));

describe("Blind Spots church study kit", () => {
  it("shows the prices, the coming terms, and the sample signup", () => {
    const { container } = renderWithProviders(<BlindSpotsKit />);
    const text = container.textContent ?? "";
    expect(text).toContain("$149");
    expect(text).toContain("$79");
    expect(text).toContain("churches under 100");
    expect(text).toContain("Full terms coming soon.");
    expect(text).toContain("The Session 1 sample is not public yet.");
    expect(text).toContain("Signing up also subscribes you to the free LiveWell newsletter.");
    expect(text).not.toMatch(/Gather|Saturate|testimonial|Buy now|Add to cart|Checkout/i);
    expect(text).not.toMatch(/\u2014/);
    const form = container.querySelector("form");
    expect(form).toBeTruthy();
    expect(form?.textContent).toContain("Tell me when the sample is ready");
    expect(container.querySelector('a[href*="checkout"], button[name="checkout"]')).toBeNull();
    form?.addEventListener("submit", (e) => e.preventDefault());
    const email = form?.querySelector('input[name="email"]') as HTMLInputElement;
    email.value = "reader@example.com";
    fireEvent.submit(form!);
    expect(vi.mocked(vercelTrack)).toHaveBeenCalledWith("newsletter_signup_started", { source: "kit-blind-spots" });
  });
});

afterEach(() => {
  vi.clearAllMocks();
});
