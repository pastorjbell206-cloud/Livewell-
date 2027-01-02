/**
 * The four LiveWell Press books: coming soon, no price, retired titles
 * only in the redirects.
 */
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { screen, within } from "@testing-library/react";
import { renderWithProviders } from "@/test/harness";
import { PRESS_BOOKS, pressBookSchema, pressListingLive } from "@/lib/pressBooks";
import { PressBookCta } from "@/components/PressBookCta";
import BlindSpots from "@/pages/BlindSpots";
import Believe from "@/pages/Believe";
import WhenGodBlessAmerica from "@/pages/WhenGodBlessAmerica";
import EndOfChristianAmerica from "@/pages/EndOfChristianAmerica";
import Books, { BooksPage } from "@/pages/Books";
import HomeBooks from "@/pages/home/HomeBooks";
import { KDP_BOOKS } from "@/lib/kdpBooks";

const ROOT = path.resolve(__dirname, "../../..");
const RULES: { source: string; destination: string; permanent?: boolean }[] = JSON.parse(
  fs.readFileSync(path.join(ROOT, "vercel.json"), "utf8"),
).redirects;

const REDIRECTS: [string, string][] = [
  ["/books/the-monster-in-the-mirror", "/books/blind-spots"],
  ["/books/when-god-bless-america", "/books/a-higher-allegiance"],
  ["/books/believe", "/books/why-believe"],
  ["/books/the-monster-in-the-mirror/thank-you", "/books/blind-spots"],
  ["/books/when-god-bless-america/thank-you", "/books/a-higher-allegiance"],
  ["/books/believe/thank-you", "/books/why-believe"],
  ["/writing/the-monster-in-the-mirror", "/books/blind-spots"],
];

/** Submitted to KDP by James (2026-12-28). Change with data/amazon.json. */
const IN_REVIEW: string[] = ["the-end-of-christian-america", "a-higher-allegiance"];

describe("LiveWell Press listings", () => {
  it.each(Object.values(PRESS_BOOKS))("$title is coming to Amazon, with no Amazon price and no listing facts", (book) => {
    expect(book.status).toBe(IN_REVIEW.includes(book.slug) ? "in-review" : "coming-soon");
    expect(pressListingLive(book)).toBe(false);
    expect(book.amazonUrl).toBeNull();
    expect(book.prices).toEqual({ kindle: null, paperback: null });
    expect(book.isbn).toBeNull();
    expect(book.pageCount).toBeNull();
    expect(book.releaseDate).toBeNull();
    expect(book.alt).toBe(`Cover of ${book.fullTitle}, by James C. Bell`);
    const schema = pressBookSchema(book);
    const json = JSON.stringify(schema);
    expect(schema.name).toBe(book.fullTitle);
    expect(schema.isbn).toBeUndefined();
    expect(schema.numberOfPages).toBeUndefined();
    expect(schema.datePublished).toBeUndefined();
    // The ebook is sold here; the book with no ebook yet has no offer.
    if (book.slug === "the-end-of-christian-america") expect(schema.offers).toBeUndefined();
    else expect(schema.offers).toMatchObject({ price: "6.99", priceCurrency: "USD" });
    expect(schema.aggregateRating).toBeUndefined();
    expect(json).not.toMatch(/AMAZON_URL|\[ISBN|\[PAGE|\[RELEASE|TBD/);
    expect(json).not.toMatch(/Susanna|five sons|wife|raised without|Gather|Saturate|church plant/i);
    expect(json).not.toMatch(/\[[A-Z]/);
    expect((schema.author as { name: string }).name).toBe("James C. Bell");
    expect((schema.publisher as { name: string }).name).toBe("LiveWell Press");
  });

  it.each(REDIRECTS)("%s is a permanent redirect to %s", (source, destination) => {
    const rules = RULES.filter((r) => r.source === source);
    expect(rules).toHaveLength(1);
    expect(rules[0].destination).toBe(destination);
    expect(rules[0].permanent).toBe(true);
    expect(RULES.some((r) => r.source === destination)).toBe(false);
  });
});

const BANNED = [
  "The Monster in the Mirror",
  "When God Bless America",
  "The Rational Case for Christian Faith",
  "Reclaiming Jesus from American Politics",
  "First Baptist",
  "Fenton",
  "Gather",
  "Saturate",
  "church plant",
  "Susanna",
  "five sons",
  "his wife",
  "raised without",
  "Ends Initiative",
  "Available now",
  "Download free",
  "$8.99",
  "8.99",
];

function rendered(node: ReactElement) {
  renderWithProviders(node);
  return document.body.textContent ?? "";
}

describe("a book that is live on Amazon", () => {
  it("has a button for each edition it has, and says the link is an Associate link", () => {
    const live = {
      ...PRESS_BOOKS["the-end-of-christian-america"],
      status: "available" as const,
      amazonUrl: "https://www.amazon.com/dp/B00TEST123",
      kindleUrl: "https://www.amazon.com/dp/B00TEST123",
    };
    const text = rendered(<PressBookCta book={live} />);
    expect(screen.getByRole("link", { name: /Kindle on Amazon/ })).toHaveAttribute("href", live.kindleUrl);
    expect(screen.queryByRole("link", { name: /Paperback on Amazon/ })).toBeNull();
    expect(text).toContain("As an Amazon Associate");
    expect(text).not.toContain("In review");
  });
});

describe("the front page and /books once a book is live", () => {
  const books = KDP_BOOKS.map((b) =>
    b.slug === "a-higher-allegiance" ? { ...b, inReview: false, kindleAsin: "B00TEST123", paperbackAsin: "B00TEST456" } : { ...b, kindleAsin: "", paperbackAsin: "" },
  );

  it("the front page leads with it, and with no book still waiting", () => {
    const text = rendered(<HomeBooks live={books.filter((b) => b.kindleAsin)} />);
    expect(screen.getByRole("link", { name: /A Higher Allegiance,\s*Paperback on Amazon/ }).getAttribute("href")).toContain("/dp/B00TEST456?tag=");
    expect(screen.getByRole("link", { name: /A Higher Allegiance,\s*Kindle on Amazon/ }).getAttribute("href")).toContain("/dp/B00TEST123?tag=");
    expect(text).toContain("As an Amazon Associate");
    expect(text).not.toContain("coming to Amazon");
    expect(text).not.toContain("The End of Christian America");
  });

  it("/books puts it first and leaves the others under Coming to Amazon", () => {
    const text = rendered(<BooksPage books={books} />);
    expect(document.querySelectorAll('a[href*="amazon.com/dp/"]')).toHaveLength(2);
    const at = (needle: string) => text.indexOf(needle);
    expect(at("The cross is not the mascot of a party.")).toBeLessThan(at("The Deconstruction of Faith"));
    expect(at("The Deconstruction of Faith")).toBeLessThan(at("The End of Christian America"));
  });
});

describe("the book pages", () => {
  it("Blind Spots shows the new title, one email field, and none of the retired lines", () => {
    const text = rendered(<BlindSpots />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Blind Spots");
    expect(screen.getByRole("button", { name: "Buy the PDF, $6.99" })).toBeTruthy();
    expect(text).toContain("How Christians Misread the Bible and How to See Clearly");
    expect(text).toContain("Paperback and Kindle coming soon");
    expect(text).toContain("James C. Bell is a pastor and author who writes about how Christians read the Bible and live faithfully in their culture.");
    expect(text).toContain("LiveWell Press");
    const chrome = document.querySelector("footer, [role='contentinfo']");
    const emails = Array.from(document.querySelectorAll('input[type="email"]')).filter((el) => !chrome?.contains(el));
    expect(emails).toHaveLength(1);
    expect(document.querySelector("form.ss-form")?.getAttribute("action")).toMatch(/substack\.com/);
    expect(screen.queryAllByRole("link", { name: /Available on Amazon/i })).toHaveLength(0);
    expect(document.querySelector('a[href$=".pdf"], a[href$=".epub"]')).toBeNull();
    for (const banned of [...BANNED, "atheis", "—", "–"]) expect(text.toLowerCase()).not.toContain(banned.toLowerCase());
  });

  it("Why Believe? keeps the questions and drops the old title", () => {
    const text = rendered(<Believe />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Why Believe?");
    expect(screen.getByRole("button", { name: "Buy the PDF, $6.99" })).toBeTruthy();
    expect(text).toContain("Honest Answers to the Hard Questions About God");
    expect(text).toContain("Paperback and Kindle coming soon");
    expect(text).not.toMatch(/from atheism|once an atheist|was an atheist|former atheist/i);
    const chrome = document.querySelector("footer, [role='contentinfo']");
    const emails = Array.from(document.querySelectorAll('input[type="email"]')).filter((el) => !chrome?.contains(el));
    expect(emails).toHaveLength(1);
    for (const banned of BANNED) expect(text).not.toContain(banned);
  });

  it("A Higher Allegiance uses the new subtitle", () => {
    const text = rendered(<WhenGodBlessAmerica />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("A Higher Allegiance");
    expect(screen.getByRole("button", { name: "Buy the PDF, $6.99" })).toBeTruthy();
    expect(text).toContain("Reclaiming Jesus from Political Idolatry");
    expect(text).toContain("In review at Amazon now");
    expect(text).not.toMatch(/from atheism|once an atheist|was an atheist/i);
    const chrome = document.querySelector("footer, [role='contentinfo']");
    const emails = Array.from(document.querySelectorAll('input[type="email"]')).filter((el) => !chrome?.contains(el));
    expect(emails).toHaveLength(1);
    for (const banned of BANNED) expect(text).not.toContain(banned);
  });

  it("The End of Christian America sends a reader to the essays already published, and sells nothing", () => {
    const text = rendered(<EndOfChristianAmerica />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("The End of Christian America");
    expect(text).toContain("What Comes Next for the Church");
    expect(text).toContain("In review at Amazon now");
    expect(text).toContain("14 chapters in three parts");
    expect(text).toContain("What Actually Killed American Christianity");
    expect(document.querySelectorAll('ol a[href^="/writing/"]')).toHaveLength(6);
    expect(document.querySelector('a[href*="amazon."]')).toBeNull();
    for (const banned of [...BANNED, "—", "–"]) expect(text).not.toContain(banned);
  });

  it("the shelf names the KDP books, stages Amazon, and links no Amazon page yet", () => {
    renderWithProviders(<Books />);
    const shelf = screen.getByRole("region", { name: "The books" });
    const hrefs = (name: RegExp) => within(shelf).getAllByRole("link", { name }).map((a) => a.getAttribute("href"));
    expect(hrefs(/Blind Spots/)).toContain("/books/blind-spots");
    expect(hrefs(/Why Believe\?/)).toContain("/books/why-believe");
    expect(hrefs(/A Higher Allegiance/)).toContain("/books/a-higher-allegiance");
    const text = shelf.textContent ?? "";
    expect(text).toContain("The End of Christian America");
    expect(text).toContain("coming soon");
    expect(text).toContain("In review at Amazon");
    expect(text).toContain("As an Amazon Associate, LiveWell Publishing earns from qualifying purchases.");
    expect(text).toContain("tag=livewell0b41-20");
    expect(text).toContain("LiveWell Publishing");
    for (const banned of BANNED) expect(text).not.toContain(banned);
    expect(shelf.querySelector('a[href$=".pdf"], a[href$=".epub"]')).toBeNull();
    expect(shelf.querySelector('a[href*="amazon.com"]')).toBeNull();
    expect(text).toContain("Ebook only");
    expect(text).toContain("Coming in print");
    // What can be bought today comes before what cannot (James, 2026-12-28).
    expect(text.indexOf("The Deconstruction of Faith")).toBeLessThan(text.indexOf("The End of Christian America"));
  });
});
