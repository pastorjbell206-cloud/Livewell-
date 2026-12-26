/**
 * A quotation followed by its reference is the Berean Standard Bible, word for
 * word (2026-12-26), in the study guides, the doctrine pages, the history
 * essays and the Honest Answers. One that names another translation beside the
 * reference ("(1 Timothy 6:10, ESV)") is that translation's, on purpose.
 */
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { ANSWERS } from "@/data/answers";

const PUBLIC = path.resolve(__dirname, "../../public");
const QUOTED = /["“]([^"“”\n]{3,1500})["”][.,;]?\s*\(((?:[1-3] )?[A-Z][a-z]+(?: of [A-Z][a-z]+)?) (\d+):\d+([^)\n]{0,60})\)/g;
const OTHER = /\b(?:ESV|KJV|NIV|NKJV|NASB|CSB|NRSV)\b/;
const words = (s: string) => s.toLowerCase().replace(/['’‘]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

const chapters = new Map<string, string | null>();
function chapter(book: string, n: string): string | null {
  const slug = book.toLowerCase().replace(/ /g, "-").replace(/^psalm$/, "psalms");
  const key = `${slug}/${n}`;
  if (!chapters.has(key)) {
    const file = path.join(PUBLIC, "bible/text", `${key}.json`);
    const verses = fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as { verses: { t: string }[] }).verses : null;
    chapters.set(key, verses && ` ${words(verses.map((v) => v.t).join(" "))} `);
  }
  return chapters.get(key)!;
}

const strings = (v: unknown): string[] =>
  typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : [];

/** Every quotation in a page's own words that its chapter does not hold. */
function strays(data: unknown): { checked: number; wrong: string[] } {
  let checked = 0;
  const wrong: string[] = [];
  for (const text of strings(data))
    for (const [, quote, book, n, more] of text.matchAll(QUOTED)) {
      const passage = chapter(book, n);
      if (!passage || OTHER.test(more)) continue;
      checked += 1;
      const pieces = quote.split(/…|\.\.\.|\. \. \.|\[[^\]]*\]/).map(words).filter((p) => p.length > 2);
      if (!pieces.every((p) => passage.includes(p))) wrong.push(`${book} ${n}: ${quote.slice(0, 120)}`);
    }
  return { checked, wrong };
}

const read = (dir: string) =>
  fs
    .readdirSync(path.join(PUBLIC, dir))
    .filter((f) => f.endsWith(".json"))
    .map((f) => [`${dir}/${f}`, JSON.parse(fs.readFileSync(path.join(PUBLIC, dir, f), "utf8"))] as const);

describe("quoted verses", () => {
  it.each([
    ["the study guides", () => read("studyguides"), 3000],
    ["the doctrine pages", () => read("theology"), 50],
    ["the history essays", () => read("history/essays"), 10],
    ["the Honest Answers", () => [["answers", ANSWERS] as const], 150],
  ])("%s quote the Berean exactly", (_name, files, least) => {
    let checked = 0;
    const wrong: string[] = [];
    for (const [file, data] of files()) {
      const s = strays(data);
      checked += s.checked;
      wrong.push(...s.wrong.map((w) => `${file} ${w}`));
    }
    expect(wrong).toEqual([]);
    expect(checked).toBeGreaterThan(least);
  });
});
