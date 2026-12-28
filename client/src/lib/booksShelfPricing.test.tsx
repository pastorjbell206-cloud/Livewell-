import { describe, expect, it } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import { renderWithProviders } from "@/test/harness";
import Books from "@/pages/Books";
import RaisingBelievers from "@/pages/RaisingBelievers";
import DeconstructionOfFaith from "@/pages/DeconstructionOfFaith";
import TheReliabilityOfScripture from "@/pages/TheReliabilityOfScripture";
import BibleAndHomosexuality from "@/pages/BibleAndHomosexuality";
import BibleAndTransgenderIdentity from "@/pages/BibleAndTransgenderIdentity";
import IsCriticalRaceTheoryBiblical from "@/pages/IsCriticalRaceTheoryBiblical";
import OFFERS from "@/data/book-offers.json";
import StudyGuideCatalog from "@/pages/studyguides/StudyGuideCatalog";
import { SHELF_ITEMS } from "@/lib/shelfItems";
import { BOOKS_SHELF_CHECKOUT_SLUG, booksShelfOffer } from "@/lib/booksShelfPricing";
import { STOREFRONT_BUNDLES, STOREFRONT_ITEMS } from "@/lib/storefrontCatalog";
import { BOOKS_PAGE_SLUGS, STOREFRONT_STRIPE_PRICE_IDS, storefrontSessionParams, storefrontCheckoutDecision, storefrontPriceId } from "@shared/storefrontCheckout";
import { storefrontPdfKey } from "@shared/storefrontPdf";

const NINE: [string, string][] = [
  ["deconstruction-of-faith", "price_1UpewIG7Y8x20otNOT5gplu8"],
  ["the-reliability-of-scripture", "price_1UpewKG7Y8x20otNwGFr6X5r"],
  ["bible-and-homosexuality", "price_1UpewMG7Y8x20otNNLURTdt6"],
  ["bible-and-transgender-identity", "price_1UpewNG7Y8x20otN8NlJhyXl"],
  ["critical-race-theory-biblical", "price_1UpewPG7Y8x20otNjaNfCyL9"],
  ["raising-believers-ebook", "price_1UpewRG7Y8x20otNiajTR5JR"],
  ["church-governance", "price_1UpewTG7Y8x20otNvGjxideg"],
  ["change-without-casualties", "price_1UpewVG7Y8x20otNlYWM7nZF"],
  ["changing-the-unchangeable", "price_1UpewXG7Y8x20otNpfIkR2EQ"],
];

describe("the nine $6.99 ebook prices", () => {
  it("records each live individual Price ID and leaves church unpriced", () => {
    for (const [slug, priceId] of NINE) {
      expect(STOREFRONT_STRIPE_PRICE_IDS[`${slug}:individual`]).toBe(priceId);
      expect(storefrontPriceId(slug, "individual")).toBe(priceId);
      expect(storefrontPriceId(slug, "church")).toBeNull();
      expect(storefrontCheckoutDecision(slug, "individual", true)).toEqual({ ok: true, priceId });
      expect(storefrontCheckoutDecision(slug, "church", true)).toEqual({ ok: false, reason: "staged" });
      expect(storefrontPdfKey(slug)).toBe(`storefront-pdfs/${slug}.pdf`);
    }
    expect(storefrontPriceId("raising-believers", "individual")).toBe(
      STOREFRONT_STRIPE_PRICE_IDS["raising-believers:individual"],
    );
    expect(storefrontPdfKey("raising-believers-ebook")).toBe("storefront-pdfs/raising-believers-ebook.pdf");
    expect(storefrontPdfKey("raising-believers")).toBe("storefront-pdfs/raising-believers.pdf");
  });
});

describe("the three books priced here", () => {
  it.each(["a-higher-allegiance", "blind-spots", "why-believe"])("%s sends its own $6.99 to Stripe, one PDF, no church price", (slug) => {
    const decision = storefrontCheckoutDecision(slug, "individual", true);
    if (!decision.ok) throw new Error("not for sale");
    expect(storefrontSessionParams(decision.priceId, "https://x.test", { slug, tier: "individual" }).line_items).toEqual([
      { price_data: { currency: "usd", unit_amount: 699, product_data: { name: expect.stringContaining("PDF ebook") } }, quantity: 1 },
    ]);
    expect(storefrontCheckoutDecision(slug, "church", true).ok).toBe(false);
    expect(storefrontCheckoutDecision(slug, "individual", false).ok).toBe(false);
  });
});

describe("/books ebook shelf", () => {
  it("prices all 19 listed ebooks by folder, including Raising Believers as raising-believers-ebook", () => {
    expect(SHELF_ITEMS).toHaveLength(19);
    expect(Object.keys(BOOKS_SHELF_CHECKOUT_SLUG)).toHaveLength(19);
    for (const item of SHELF_ITEMS) {
      const offer = booksShelfOffer(item.folder);
      expect(offer, item.folder).not.toBeNull();
      expect(storefrontPriceId(offer!.slug, "individual")).toMatch(/^(price_|own:)/);
    }
    expect(booksShelfOffer("raising-believers")?.slug).toBe("raising-believers-ebook");
    expect(booksShelfOffer("raising-believers")?.individual).toBe(6.99);
    expect(booksShelfOffer("raising-believers")?.church).toBeNull();
    expect(booksShelfOffer("deacon-qualifications")?.slug).toBe("deacon-qualifications-and-selection");
    expect(booksShelfOffer("finding-installing-elders")?.slug).toBe("finding-and-installing-elders");
  });

  it("shows $6.99 individual checkout on the nine new cards and hides church license there", () => {
    renderWithProviders(<Books />);
    const shelf = screen.getByRole("region", { name: "The books" });
    const text = shelf.textContent ?? "";
    expect(text).not.toContain("No price is set");
    expect(text).toContain("Buy the PDF, $6.99");
    expect(shelf.querySelector('img[src="/covers/press/the-end-of-christian-america-400.webp"]')).not.toBeNull();

    const raising = within(shelf).getByRole("heading", { name: "Raising Believers" }).closest("article");
    expect(raising).not.toBeNull();
    expect(raising!.textContent).toContain("Buy the PDF, $6.99");
    expect(within(raising as HTMLElement).getByRole("button", { name: "Buy the PDF, $6.99" })).toBeTruthy();
    expect(within(raising as HTMLElement).queryByRole("button", { name: /^Buy for your church, \$/ })).toBeNull();

    const elders = within(shelf).getByRole("heading", { name: "What Elders Are For" }).closest("article");
    expect(elders).not.toBeNull();
    expect(within(elders as HTMLElement).getByRole("button", { name: /^Buy for your church, \$/ })).toBeTruthy();

    const nineHeadings = [
      "The Deconstruction of Faith",
      "The Reliability of Scripture",
      "What Does the Bible Really Say About Homosexuality?",
      "What Does the Bible Say About Transgender Identity?",
      "Is Critical Race Theory Biblical?",
      "Raising Believers",
      "Church Governance That Works",
      "Change Without Casualties",
      "Changing the Unchangeable: Leading a Church Through a Hard Change",
    ];
    for (const title of nineHeadings) {
      const card = within(shelf).getByRole("heading", { name: title }).closest("article");
      expect(card, title).not.toBeNull();
      expect(card!.textContent).toContain("$6.99");
      expect(within(card as HTMLElement).queryByRole("button", { name: /^Buy for your church, \$/ })).toBeNull();
    }

    fireEvent.click(within(raising as HTMLElement).getByRole("button", { name: "Buy the PDF, $6.99" }));
  });
});

describe("/studyguides priced catalog", () => {
  it("lists only resources that have an individual Price ID, and every listed item is priced", () => {
    for (const item of STOREFRONT_ITEMS) {
      expect(storefrontPriceId(item.slug, "individual"), item.slug).toMatch(/^price_/);
      expect(storefrontPriceId(item.slug, "church"), item.slug).toMatch(/^price_/);
    }
    for (const bundle of STOREFRONT_BUNDLES) {
      expect(storefrontPriceId(bundle.slug, "individual"), bundle.slug).toMatch(/^price_/);
      expect(storefrontPriceId(bundle.slug, "church"), bundle.slug).toMatch(/^price_/);
    }
    renderWithProviders(<StudyGuideCatalog />);
    const catalog = screen.getByRole("region", { name: "Downloadable resources" });
    expect(catalog.querySelector("[data-storefront-count]")?.getAttribute("data-storefront-count")).toBe("111");
    expect(catalog.textContent).not.toContain("No price is set");
  });
});

describe("an ebook's own page", () => {
  it.each([
    ["Raising Believers", RaisingBelievers],
    ["The Deconstruction of Faith", DeconstructionOfFaith],
    ["The Reliability of Scripture", TheReliabilityOfScripture],
    ["What Does the Bible Really Say About Homosexuality?", BibleAndHomosexuality],
    ["What Does the Bible Say About Transgender Identity?", BibleAndTransgenderIdentity],
    ["Is Critical Race Theory Biblical?", IsCriticalRaceTheoryBiblical],
  ])("%s can be bought from its page, with the refund line, and links no file", (title, Page) => {
    renderWithProviders(<Page />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(title);
    expect(screen.getAllByRole("button", { name: "Buy the PDF, $6.99" })).toHaveLength(2);
    expect(document.body.textContent).toContain("Full refund within 60 days");
    expect(document.body.textContent).not.toMatch(/—|former atheist|from atheism/i);
    expect(document.querySelector('a[href$=".pdf"], a[href$=".epub"]')).toBeNull();
    expect(document.querySelector('meta[name="robots"][content*="noindex"]')).toBeNull();
  });

  it("sends a buyer who backs out to the books page, and a study guide's buyer to the study guides", () => {
    expect(BOOKS_PAGE_SLUGS).toEqual(new Set(Object.values(BOOKS_SHELF_CHECKOUT_SLUG)));
    const back = (slug: string) => storefrontSessionParams("price_x", "https://x.test", { slug, tier: "individual" }).cancel_url;
    expect(back("raising-believers-ebook")).toBe("https://x.test/books");
    expect(back("raising-believers")).toBe("https://x.test/studyguides");
  });

  it("is offered only on pages that exist, and never beside a care page", () => {
    for (const [folder, pages] of Object.entries(OFFERS.offers)) {
      expect(booksShelfOffer(folder), folder).not.toBeNull();
      for (const p of pages) expect(p).toMatch(/^\/(questions\/[a-z-]+|answers)\/[a-z0-9-]+$/);
    }
  });
});
