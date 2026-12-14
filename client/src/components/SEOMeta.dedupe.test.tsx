/**
 * The prerendered head and the page's own SEOMeta each wrote the title,
 * description, canonical and JSON-LD, so a rendered page held two of each
 * (the audit of 2026-12-02). Once the page renders its own, the static copy
 * goes; static structured data of a kind the page does not render stays.
 */
import { describe, expect, it } from "vitest";
import { dropStaticCopies } from "./SEOMeta";

const ld = (type: string, own = false) =>
  `<script type="application/ld+json"${own ? ' data-lw-seo=""' : ""}>${JSON.stringify({ "@context": "https://schema.org", "@type": type })}</script>`;

describe("dropStaticCopies", () => {
  it("keeps one of each: the page's own where it has one, the static where it has none", () => {
    document.head.innerHTML = [
      "<title>Static</title>",
      '<meta name="description" content="static">',
      '<link rel="canonical" href="https://www.livewellbyjamesbell.co/about">',
      ld("Person"),
      ld("BreadcrumbList"),
      ld("VideoObject"),
      '<title data-lw-seo="">Own</title>',
      '<meta name="description" content="own" data-lw-seo="">',
      '<link rel="canonical" href="https://www.livewellbyjamesbell.co/about" data-lw-seo="">',
      ld("Person", true),
    ].join("");
    dropStaticCopies(document);
    expect(Array.from(document.querySelectorAll("title")).map((t) => t.textContent)).toEqual(["Own"]);
    expect(document.querySelectorAll('meta[name="description"]')).toHaveLength(1);
    expect(document.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
    const types = Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((s) => JSON.parse(s.textContent!)["@type"]);
    expect(types.sort()).toEqual(["BreadcrumbList", "Person", "VideoObject"]);
  });

  it("drops stale social tags on navigation and protects inline SVG titles", () => {
    document.head.innerHTML = [
      '<title>Old</title><title data-lw-seo="">New</title>',
      '<meta property="og:url" content="/old"><meta property="og:url" data-lw-seo="" content="/new">',
      '<meta name="twitter:title" content="Old"><meta property="article:author" content="Old">',
      '<meta name="robots" content="noindex">',
    ].join("");
    document.body.innerHTML = "<svg><title>Map legend</title></svg>";
    dropStaticCopies(document);
    expect(document.head.querySelectorAll("meta")).toHaveLength(1);
    expect(document.head.querySelector('meta[property="og:url"]')?.getAttribute("content")).toBe("/new");
    expect(document.querySelector("svg title")?.textContent).toBe("Map legend");
    document.body.innerHTML = "";
  });

  it("leaves a page with no head of its own as it was", () => {
    document.head.innerHTML = `<title>Static</title>${ld("BreadcrumbList")}`;
    dropStaticCopies(document);
    expect(document.querySelectorAll("title")).toHaveLength(1);
    expect(document.querySelectorAll('script[type="application/ld+json"]')).toHaveLength(1);
  });
});
