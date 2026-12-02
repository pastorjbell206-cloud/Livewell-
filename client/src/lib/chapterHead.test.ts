/**
 * Every Study Bible chapter's search title and description (lib/chapterHead.ts):
 * within what a search result shows, never cut with an ellipsis (the audit
 * of 2026-12-02 found John 3's title at 82 characters and its description
 * ending "unless he is born…").
 */
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { chapterSearchDescription, chapterSearchTitle } from "./chapterHead";

const ROOT = path.resolve(__dirname, "../../..");
const BIBLE = path.join(ROOT, "client/public/bible");
const books = JSON.parse(fs.readFileSync(path.join(BIBLE, "books.json"), "utf8")) as { slug: string; name: string; chapters: number; testament: string }[];
const note = (slug: string, c: number) => {
  const f = path.join(BIBLE, "notes", slug, `${c}.json`);
  return fs.existsSync(f) ? (JSON.parse(fs.readFileSync(f, "utf8")) as { title?: string; summary?: string }) : null;
};

describe("a chapter's search head", () => {
  it("names John 3 within 60 characters and describes it in a whole sentence", () => {
    const n = note("john", 3)!;
    expect(`${chapterSearchTitle("John", 3, n.title)} | LiveWell`).toBe("John 3: Nicodemus, New Birth | LiveWell");
    expect(chapterSearchDescription("John", 3, n, "Greek")).toBe(
      "John 3, Nicodemus, New Birth, and God's Love for the World: study notes, cross-references, and the Greek beneath every word.",
    );
  });

  it("keeps every chapter's title within 60 characters and every description within 155, with no ellipsis", () => {
    for (const b of books) {
      const name = b.slug === "psalms" ? "Psalm" : b.name;
      const lang = b.testament === "OT" ? "Hebrew" : "Greek";
      for (let c = 1; c <= b.chapters; c++) {
        const n = note(b.slug, c);
        const title = `${chapterSearchTitle(name, c, n?.title)} | LiveWell`;
        const description = chapterSearchDescription(name, c, n, lang);
        expect(title.length, title).toBeLessThanOrEqual(60);
        expect(description.length, description).toBeLessThanOrEqual(155);
        expect(description, `${name} ${c}`).not.toContain("…");
        expect(title.startsWith(`${name} ${c}`), title).toBe(true);
      }
    }
  });
});
