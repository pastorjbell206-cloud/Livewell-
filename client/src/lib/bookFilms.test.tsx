/**
 * "Films on John": the films on each book of the Bible
 * (client/public/index/book-films.json, written with the passage index), the
 * film library's ?book= filter, and the line on a book's page.
 */
import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";

import { renderWithProviders } from "@/test/harness";
import BibleFilms from "@/pages/explorer/BibleFilms";
import { narratedSlugFor } from "@/components/ChapterFilms";
import { forgetBookFilms, isBookFilmsIndex, type BookFilmsIndex } from "./bookFilms";
import { FILMS, filmBySlug, findFilms, isFiltered, libraryHref, readFilter } from "./filmLibrary";

const PUB = path.resolve(__dirname, "../../public");
const json = (rel: string) => JSON.parse(fs.readFileSync(path.join(PUB, rel), "utf8"));
const INDEX: BookFilmsIndex = json("index/book-films.json");
const BOOKS: { slug: string; name: string; chapters: number }[] = json("bible/books.json");
const at = (url: string) => window.history.replaceState({}, "", url);

describe("the films on each book (index/book-films.json)", () => {
  it("has every book of the Bible, by its own name, in order", () => {
    expect(isBookFilmsIndex(INDEX)).toBe(true);
    expect(Object.keys(INDEX)).toEqual(BOOKS.map((b) => b.slug));
    for (const b of BOOKS) expect(INDEX[b.slug].name).toBe(b.name);
  });

  it("names only live films, none twice, a book's own film first", () => {
    for (const [slug, b] of Object.entries(INDEX)) {
      expect(b.films.filter((f) => !filmBySlug(f)), slug).toEqual([]);
      expect(new Set(b.films).size, slug).toBe(b.films.length);
      if (b.own) expect(b.films[0], slug).toBe(b.own);
    }
    expect(INDEX.john.own).toBe("book-john");
  });

  it("is exactly the narrated films the book's chapters offer (the passage index's film rows)", () => {
    for (const b of [BOOKS.find((x) => x.slug === "john")!, BOOKS.find((x) => x.slug === "ruth")!, BOOKS.find((x) => x.slug === "romans")!]) {
      const fromChapters = new Set<string>();
      for (let n = 1; n <= b.chapters; n++) {
        const file = path.join(PUB, `index/chapters/${b.slug}/${n}.json`);
        if (!fs.existsSync(file)) continue;
        for (const row of JSON.parse(fs.readFileSync(file, "utf8")) as { k: string; h: string }[]) {
          const slug = row.k === "film" ? narratedSlugFor(row.h) : null;
          if (slug) fromChapters.add(slug);
        }
      }
      expect([...INDEX[b.slug].films].sort(), b.slug).toEqual(Array.from(fromChapters).sort());
    }
  });
});

describe("the library's book filter", () => {
  it("is read from the address and written back to it", () => {
    expect(readFilter("?book=john").book).toBe("john");
    expect(readFilter("?book=1-john&length=short")).toMatchObject({ book: "1-john", length: "short" });
    expect(readFilter("?book=John%203").book).toBeUndefined();
    expect(readFilter("").book).toBeUndefined();
    expect(libraryHref({ book: "john" })).toBe("/study/films?book=john");
    expect(libraryHref({ book: "john", series: "history" })).toBe("/study/films?book=john&series=history");
    expect(isFiltered({ series: null, length: null, q: "", book: "john" })).toBe(true);
  });

  it("leaves the book's films, in the book's order, and nothing until the list has arrived", () => {
    const john = INDEX.john.films;
    expect(findFilms({ series: null, length: null, q: "", book: "john" }, null, john).map((h) => h.film.slug)).toEqual(john);
    expect(findFilms({ series: null, length: null, q: "", book: "john" }, null, undefined)).toEqual([]);
    const short = findFilms({ series: null, length: "short", q: "", book: "john" }, null, john);
    expect(short.length).toBeGreaterThan(0);
    expect(short.every((h) => h.film.seconds < 120 && john.includes(h.film.slug))).toBe(true);
    // no book: the whole library, as before
    expect(findFilms({ series: null, length: null, q: "" })).toHaveLength(FILMS.length);
  });
});

describe("/study/films?book=john", () => {
  beforeEach(() => {
    forgetBookFilms();
    window.localStorage.clear();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => (String(url).endsWith("/index/book-films.json") ? { ok: true, status: 200, json: async () => INDEX } : { ok: false, status: 404, json: async () => ({}) })),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    forgetBookFilms();
    at("/");
  });

  it("shows Films on John, the book's own film first, and takes the filter off with one press", async () => {
    at("/study/films?book=john");
    renderWithProviders(<BibleFilms />);
    await screen.findByRole("heading", { level: 2, name: "Films on John" });
    const cards = Array.from(document.querySelectorAll<HTMLAnchorElement>("a[data-film]")).map((a) => a.dataset.film);
    expect(cards).toEqual(INDEX.john.films);
    expect(screen.getByRole("status").textContent).toBe(`${INDEX.john.films.length} films on John.`);
    // neither the one-minute answers nor the remade films are filed against a book
    expect(document.querySelector("a[data-short], a[data-remake]")).toBeNull();
    expect(screen.getByRole("link", { name: "The book of John" }).getAttribute("href")).toBe("/study/bible/john");
    fireEvent.click(screen.getByRole("button", { name: "Films on John: remove this filter" }));
    await waitFor(() => expect(window.location.search).toBe(""));
    expect(screen.queryByRole("heading", { level: 2, name: "Films on John" })).toBeNull();
  });

  it("says so plainly when a book has no film yet", async () => {
    const none = Object.entries(INDEX).find(([, b]) => b.films.length === 0);
    if (!none) return;
    at(`/study/films?book=${none[0]}`);
    renderWithProviders(<BibleFilms />);
    await screen.findByText(`No film quotes or reads from ${none[1].name} yet. Every film is in the library.`);
    expect(screen.getByRole("button", { name: "Show every film" })).toBeTruthy();
  });
});
