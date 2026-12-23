import { describe, it, expect } from "vitest";
import { bylineHtml, inline } from "../../../scripts/lib/prerender-inline.mjs";
import { nearestEssays, relatedHtml } from "../../../scripts/lib/essay-related.mjs";

describe("prerender inline links", () => {
  it("drops a javascript link, keeps a site path, and makes an absolute site URL local", () => {
    expect(inline("[a](javascript:alert(1))")).toBe("a");
    expect(inline("[a](/writing/x)")).toBe('<a href="/writing/x">a</a>');
    expect(inline("[a](https://readlivewell.com/about)")).toBe('<a href="/about">a</a>');
  });

  it("omits Updated when the two dates are the same day", () => {
    const same = bylineHtml("James Bell", "2026-06-09T15:00:00.000Z", "2026-06-09T22:00:00.000Z");
    expect(same.match(/<time/g)).toHaveLength(1);
    expect(same).toContain('datetime="2026-06-09"');
    expect(same).not.toContain("Updated");
    const changed = bylineHtml("James Bell", "2026-06-09T15:00:00.000Z", "2026-11-17T12:00:00.000Z");
    expect(changed.match(/<time/g)).toHaveLength(2);
    expect(changed).toContain("Updated");
    expect(changed).toContain('datetime="2026-11-17"');
  });
});

describe("related reading", () => {
  const live = [
    { slug: "every-generation-was-sure-it-was", title: "Every generation", section: "the-mirror" },
    { slug: "one", title: "One", section: "the-mirror" },
    { slug: "two", title: "Two", section: "the-mirror" },
    { slug: "three", title: "Three", section: "other" },
  ];

  it("puts the chosen next essay first, then the same section, then the page that goes deeper and the book", () => {
    expect(nearestEssays("every-generation-was-sure-it-was", live).map((e) => e.slug)).toEqual(["one", "two", "three"]);
    const chosen = { slug: "the-monster-is-never-the-one-in-the", title: "The Monster", section: "other" };
    expect(nearestEssays("every-generation-was-sure-it-was", [...live, chosen])[0]).toBe(chosen);
    const html = relatedHtml("every-generation-was-sure-it-was", live);
    expect(html).toContain('href="/study/how-to-study"');
    expect(html).toContain('href="/books/blind-spots"');
    expect(relatedHtml("a-quiet-tuesday", live)).not.toContain("/books/");
  });
});
