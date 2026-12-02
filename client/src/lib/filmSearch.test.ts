/**
 * The films in the site search (/search): every film that is not already
 * found through its Explorer page is in the index's "Films" group, under its
 * own title, and a search for a film's name finds it.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FILMS, LIBRARY_PATH, filmPageHref } from "./filmLibrary";
import { REMAKES, remakeHref } from "./remakes";
import { SHORTS } from "./shorts";
import { indexEntries, scoreEntry } from "./siteSearch";

const INDEX = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../public/search-index.json"), "utf8")) as { sources: { label: string; indexHref: string; entries: { title: string; href: string; blurb?: string }[] }[] };
const films = INDEX.sources.find((s) => s.label === "Films")!;
const everyHref = new Set(INDEX.sources.flatMap((s) => s.entries.map((e) => e.href)));

describe("films in the site search", () => {
  it("has a Films group that opens the film library", () => {
    expect(films.indexHref).toBe(LIBRARY_PATH);
  });

  it("finds every narrated film, at its own page", () => {
    expect(FILMS.filter((f) => !everyHref.has(filmPageHref(f))).map((f) => f.slug)).toEqual([]);
  });

  it("finds every remade film at its watch page, by its title", () => {
    for (const r of REMAKES) {
      const entry = films.entries.find((e) => e.href === remakeHref(r));
      expect(entry?.title, r.slug).toBe(r.title);
    }
    const all = indexEntries(INDEX);
    const first = REMAKES[0];
    const hits = all.filter((e) => scoreEntry(e, first.title) > 0).sort((a, b) => scoreEntry(b, first.title) - scoreEntry(a, first.title));
    expect(hits[0]?.href).toBe(remakeHref(first));
    expect(hits[0]?.sourceLabel).toBe("Films");
  });

  it("gives each film a line of its own and lists no one-minute answer", () => {
    expect(films.entries.filter((e) => !e.blurb).map((e) => e.href)).toEqual([]);
    const shortIds = new Set(SHORTS.map((s) => s.id));
    expect(films.entries.filter((e) => /[?&]short=/.test(e.href) || shortIds.has(e.href.split("/").pop() ?? ""))).toEqual([]);
  });
});
