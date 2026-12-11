/**
 * The slug decision, with a tiny set. The full index is checked by
 * `node scripts/build-known-paths.mjs --check`, and the HTTP statuses by
 * `node scripts/verify-slug-404.mjs`.
 */
import { describe, it, expect } from "vitest";
import { isUnknownSlug } from "../../../scripts/lib/slug-guard-core.mjs";

const known = new Set([
  "/",
  "/writing",
  "/writing/every-generation-was-sure-it-was",
  "/books/blind-spots",
  "/subscribe",
  "/admin/login",
  "/study/bible/john/3",
  "/study/word",
  "/topics",
  "/topics/living-after-christendom",
]);

describe("unknown slugs", () => {
  it("404s a missing essay or book and keeps a real page", () => {
    // Built by joining, so the link gate does not read these as real hrefs.
    expect(isUnknownSlug("/writing/" + "no-such-essay", known)).toBe(true);
    expect(isUnknownSlug("/books/" + "no-such-book", known)).toBe(true);
    expect(isUnknownSlug("/writing/every-generation-was-sure-it-was", known)).toBe(false);
    expect(isUnknownSlug("/books/blind-spots", known)).toBe(false);
    expect(isUnknownSlug("/study/bible/john/999", known)).toBe(true);
    expect(isUnknownSlug("/study/bible/john/3", known)).toBe(false);
    expect(isUnknownSlug("/", known)).toBe(false);
    expect(isUnknownSlug("/subscribe", known)).toBe(false);
    expect(isUnknownSlug("/topics/christianity-in-a-secular-age", known)).toBe(true);
    expect(isUnknownSlug("/topics/living-after-christendom", known)).toBe(false);
    expect(isUnknownSlug("/admin/login", known)).toBe(false);
    expect(isUnknownSlug("/academy/certificate/track/someone", known)).toBe(false);
    expect(isUnknownSlug("/study/word/NO-SUCH-WORD", known)).toBe(true);
  });
});
