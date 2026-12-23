import { afterEach, describe, expect, it } from "vitest";
import { checkoutFrom, checkoutIsPaid } from "@shared/storefrontCheckout";
import { firstTouch, forgetFirstTouch, noteFirstTouch, readTouch } from "./firstTouch";

const AT = "https://readlivewell.com";

afterEach(() => {
  forgetFirstTouch();
  sessionStorage.clear();
});

describe("where a visit began", () => {
  it.each([
    [`${AT}/writing/a?utm_source=Facebook&utm_medium=social&utm_campaign=Christmas`, "https://l.facebook.com/", "facebook/christmas"],
    [`${AT}/writing/a?utm_source=substack`, "", "substack"],
    [`${AT}/writing/a`, "https://www.google.com/search?q=private+words", "google.com"],
    [`${AT}/writing/a`, "", "direct"],
    [`${AT}/books`, `${AT}/`, "direct"],
  ])("%s from %s is %s", (href, ref, label) => {
    const t = readTouch(href, ref);
    expect(t.label).toBe(label);
    expect(checkoutFrom(t.label)).toBe(label);
    expect(JSON.stringify(t)).not.toContain("private");
  });

  it("drops an address, a click id and every word that is not one of ours", () => {
    const t = readTouch(`${AT}/a?utm_source=me@example.com&fbclid=abc123&email=me@example.com&utm_campaign=x`, "");
    expect(JSON.stringify(t)).not.toMatch(/example|fbclid|abc123|@/);
  });

  it("keeps the first page while the reader moves about", () => {
    window.history.pushState({}, "", "/writing/one?utm_source=facebook&utm_campaign=doubt");
    noteFirstTouch();
    window.history.pushState({}, "", "/subscribe");
    forgetFirstTouch();
    expect(firstTouch()).toEqual({ url: `${location.origin}/writing/one?utm_source=facebook&utm_campaign=doubt`, label: "facebook/doubt" });
  });
});

describe("a sale", () => {
  it("is paid only when the money is in", () => {
    expect(checkoutIsPaid({ payment_status: "paid" })).toBe(true);
    expect(checkoutIsPaid({ payment_status: "no_payment_required" })).toBe(true);
    expect(checkoutIsPaid({ payment_status: "unpaid" })).toBe(false);
  });
  it("carries a channel and nothing else", () => {
    for (const bad of ["me@example.com", "https://x.com/?q=1", "", 3, "a".repeat(200), "<b>"]) expect(checkoutFrom(bad)).toBeUndefined();
  });
});
