import { describe, expect, it } from "vitest";
import { STOREFRONT_STRIPE_PRICE_IDS, storefrontCheckoutDecision, storefrontCheckoutEnabled, storefrontSessionParams } from "@shared/storefrontCheckout";
import fs from "node:fs";
import path from "node:path";
import { AMAZON_ASSOCIATE_TAG, amazonProductUrl, withAmazonTag } from "@shared/amazonAssociate";
import { KDP_BOOKS, KDP_FLAGSHIPS, kdpKindleUrl, kdpPaperbackUrl } from "@/lib/kdpBooks";
import { STOREFRONT_BUNDLES, STOREFRONT_ITEMS, audienceLabel } from "@/lib/storefrontCatalog";

const BANNED = [/Fenton/i, /Redemption Church/i, /Gather Church/i, /former atheist/i, /Grandville/i, /—/, /–/];

describe("the sales catalog", () => {
  it("holds 111 pass resources and 3 flagship bundles", () => {
    expect(STOREFRONT_ITEMS).toHaveLength(111);
    expect(STOREFRONT_BUNDLES).toHaveLength(3);
    expect(new Set(STOREFRONT_ITEMS.map((item) => item.audience))).toEqual(new Set(["everyday", "pastors"]));
    for (const item of STOREFRONT_ITEMS) {
      expect(item.recommendedPriceUsd).toBeGreaterThan(0);
      expect(item.churchLicensePriceUsd).toBeGreaterThan(item.recommendedPriceUsd);
      expect(item.summary.length).toBeGreaterThan(0);
      expect(item.summary.length).toBeLessThanOrEqual(160);
      expect(audienceLabel(item.audience)).toMatch(/Everyday readers|Pastors and church leaders/);
      expect(item.cover.startsWith("/covers/storefront/")).toBe(true);
      expect(fs.existsSync(path.join(process.cwd(), "client/public", item.cover))).toBe(true);
    }
    for (const bundle of STOREFRONT_BUNDLES) {
      expect(fs.existsSync(path.join(process.cwd(), "client/public", bundle.cover))).toBe(true);
    }
  });

  it("names the three bundles and their staged prices", () => {
    expect(STOREFRONT_BUNDLES.map((b) => [b.slug, b.recommendedPriceUsd, b.churchLicensePriceUsd])).toEqual([
      ["complete-livewell-study-guide-library", 149, 299],
      ["pcn-elder-and-deacon-board-kit", 49, 129],
      ["pcn-complete-pastor-handbook-library", 99, 199],
    ]);
  });

  it("keeps the banned names and em dashes out of the catalog copy", () => {
    const blob = JSON.stringify({ items: STOREFRONT_ITEMS, bundles: STOREFRONT_BUNDLES });
    for (const banned of BANNED) expect(blob).not.toMatch(banned);
  });
});

describe("KDP slots", () => {
  it("features two flagships and keeps Blind Spots and Why Believe? off sale", () => {
    expect(KDP_FLAGSHIPS.map((b) => b.title)).toEqual(["The End of Christian America", "A Higher Allegiance"]);
    expect(KDP_FLAGSHIPS[0]?.cover).toBe("/covers/press/the-end-of-christian-america-400.webp");
    expect(fs.existsSync(path.join(process.cwd(), "client/public/covers/press/the-end-of-christian-america-400.webp"))).toBe(true);
    expect(fs.existsSync(path.join(process.cwd(), "client/public/covers/press/the-end-of-christian-america-800.webp"))).toBe(true);
    const soon = KDP_BOOKS.filter((b) => b.shelf === "soon").map((b) => b.slug);
    expect(soon).toEqual(["blind-spots", "why-believe"]);
    for (const book of KDP_BOOKS) {
      expect(book.kindleAsin).toBe("");
      expect(book.paperbackAsin).toBe("");
      expect(kdpKindleUrl(book)).toBeNull();
      expect(kdpPaperbackUrl(book)).toBeNull();
    }
  });

  it("builds a tagged Amazon URL only from a real ASIN", () => {
    expect(amazonProductUrl("")).toBeNull();
    expect(amazonProductUrl("not-an-asin")).toBeNull();
    expect(amazonProductUrl("B00TEST123")).toBe(`https://www.amazon.com/dp/B00TEST123?tag=${AMAZON_ASSOCIATE_TAG}`);
    expect(withAmazonTag("https://www.amazon.com/s?k=9781957905334")).toBe(
      `https://www.amazon.com/s?k=9781957905334&tag=${AMAZON_ASSOCIATE_TAG}`,
    );
    expect(withAmazonTag("https://readlivewell.com/books")).toBe("https://readlivewell.com/books");
  });
});

describe("staged checkout", () => {
  it("stays off, and a live session would use a Price ID rather than an amount", () => {
    expect(storefrontCheckoutEnabled(undefined)).toBe(false);
    expect(storefrontCheckoutEnabled("true")).toBe(true);
    expect(Object.keys(STOREFRONT_STRIPE_PRICE_IDS)).toHaveLength(237);
    expect(storefrontCheckoutDecision("addiction-and-recovery", "individual", false)).toEqual({ ok: false, reason: "staged" });
    expect(storefrontCheckoutDecision("addiction-and-recovery", "church", true).ok).toBe(true);
    expect(storefrontCheckoutDecision("addiction-and-recovery", "individual", true)).toEqual({
      ok: true,
      priceId: STOREFRONT_STRIPE_PRICE_IDS["addiction-and-recovery:individual"],
    });
    const params = storefrontSessionParams("price_test", "https://readlivewell.com", {
      slug: "addiction-and-recovery",
      tier: "individual",
    });
    expect(params.line_items).toEqual([{ price: "price_test", quantity: 1 }]);
    expect(JSON.stringify(params)).not.toContain("price_data");
    expect(JSON.stringify(params)).not.toContain("unit_amount");
  });
});
