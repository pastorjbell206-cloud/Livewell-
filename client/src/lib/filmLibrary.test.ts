/**
 * The film library's data and rules: every live film has one series, the
 * series come from the films' own data (scripts/lib/film-series.mjs), every
 * count the site shows of the films is read from that data, and the filter,
 * the search and the device's record behave.
 */
import { beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

import { GROUP_SERIES, LENGTHS, SERIES, isCarePage, lengthOf as nodeLengthOf, seriesOf } from "../../../scripts/lib/film-series.mjs";
import {
  FILMS,
  FILM_COUNT,
  FILM_LENGTHS,
  FILM_PROGRESS_KEY,
  FILM_SERIES,
  clock,
  filmPageHref,
  filmsIn,
  findFilms,
  lengthOf,
  libraryHref,
  loadFilmWords,
  newestFilms,
  noteFilmProgress,
  NO_FILTER,
  placeInSeries,
  readFilmProgress,
  readFilter,
  runningTime,
  unfinishedFilms,
} from "./filmLibrary";
import { entryById } from "./siteCatalog";

const ROOT = path.resolve(__dirname, "../../..");
const text = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const json = (p: string) => JSON.parse(text(p));

const LIVE: string[] = json("scripts/narrated-films-live.json");
const NARRATED: { slug: string; page: string; seconds: number }[] = json("client/src/data/narrated-films.json").films;
const EXPLORER = json("client/public/explorer/index.json");
const SENSITIVE = json("client/src/data/sensitive-pages.json");
const BOOKS = new Set<string>(json("client/public/bible/books.json").map((b: { slug: string }) => b.slug));

describe("the series rule (scripts/lib/film-series.mjs)", () => {
  it("names a film's series from its own data, in order: its script, its Explorer group, its slug, its page", () => {
    expect(seriesOf({ slug: "x", page: "/books/y", series: "reliable", group: "books" })).toBe("reliable");
    expect(seriesOf({ slug: "x", page: "/study/explorer/watch/x", group: "verses" })).toBe("stories");
    expect(seriesOf({ slug: "x", page: "/study/explorer/watch/x", group: "beliefs" })).toBe("believe");
    expect(seriesOf({ slug: "apol-x", page: "/anywhere" })).toBe("reliable");
    expect(seriesOf({ slug: "doc-x", page: "/anywhere" })).toBe("believe");
    expect(seriesOf({ slug: "hist-x", page: "/anywhere" })).toBe("history");
    expect(seriesOf({ slug: "x", page: "/skeptics" })).toBe("reliable");
    expect(seriesOf({ slug: "x", page: "/questions/text/copies" })).toBe("reliable");
    expect(seriesOf({ slug: "x", page: "/theology/history/the-reformation" })).toBe("history");
    expect(seriesOf({ slug: "x", page: "/study" })).toBe("story");
    expect(seriesOf({ slug: "x", page: "/study/how-to-study" })).toBe("ideas");
    expect(seriesOf({ slug: "x", page: "/tracks/mark" }, BOOKS)).toBe("books");
    expect(seriesOf({ slug: "x", page: "/tracks/new-to-this" }, BOOKS)).toBe("ideas");
    expect(seriesOf({ slug: "x", page: "/books/blind-spots" })).toBe("ideas");
  });

  it("refuses a series or an Explorer group it does not know", () => {
    expect(() => seriesOf({ slug: "x", page: "/y", series: "misc" })).toThrow(/unknown series/);
    expect(() => seriesOf({ slug: "x", page: "/y", group: "new-group" })).toThrow(/no series/);
  });

  it("has a series for every group the Explorer has", () => {
    for (const g of EXPLORER.filmGroups) expect(GROUP_SERIES[g.id as keyof typeof GROUP_SERIES], g.id).toBeTruthy();
  });

  it("knows a care page from the site's own list", () => {
    expect(isCarePage(`/studyguides/${SENSITIVE.studyguides[0]}`, SENSITIVE)).toBe(true);
    expect(isCarePage(`/life/${SENSITIVE.life[0]}`, SENSITIVE)).toBe(true);
    expect(isCarePage("/study/explorer/watch/book-genesis", SENSITIVE)).toBe(false);
    expect(isCarePage("/study", SENSITIVE)).toBe(false);
  });
});

describe("the library's data", () => {
  it("holds every live film once, in the order it went live", () => {
    expect(FILMS.map((f) => f.slug)).toEqual(LIVE);
    expect(FILMS.map((f) => f.slug)).toEqual(NARRATED.map((f) => f.slug));
    for (const f of FILMS) {
      const full = NARRATED.find((n) => n.slug === f.slug)!;
      expect([f.page, f.seconds], f.slug).toEqual([full.page, full.seconds]);
    }
  });

  it("puts every film in exactly one series, and the series are the eight the library names", () => {
    expect(FILM_SERIES.map((s) => s.name)).toEqual([
      "The Bible's story",
      "Books of the Bible",
      "What Christians believe",
      "Hard questions",
      "Is the Bible reliable?",
      "Big ideas",
      "Stories and verses",
      "Church history",
    ]);
    expect(FILM_SERIES.map((s) => s.id)).toEqual(SERIES.map((s: { id: string }) => s.id));
    const placed = FILM_SERIES.flatMap((s) => s.films);
    expect(placed.length).toBe(FILM_COUNT);
    expect(new Set(placed).size).toBe(FILM_COUNT);
    for (const s of FILM_SERIES) {
      expect(s.films.length, s.id).toBeGreaterThan(0);
      for (const f of filmsIn(s.id)) expect(f.series, f.slug).toBe(s.id);
    }
  });

  it("agrees with the rule, film by film", () => {
    const group = new Map<string, string>(EXPLORER.films.map((f: { slug: string; group: string }) => [f.slug, f.group]));
    for (const f of FILMS) {
      const own = json(`film/${f.slug}/script.json`).series as string | undefined;
      const g = f.page === `/study/explorer/watch/${f.slug}` ? group.get(f.slug) : undefined;
      expect(f.series, f.slug).toBe(seriesOf({ slug: f.slug, page: f.page, series: own, group: g }, BOOKS));
      expect(Boolean(f.care), f.slug).toBe(isCarePage(f.page, SENSITIVE));
    }
  });

  it("keeps the Explorer's own order inside a series, and the books of the Bible in the Bible's order", () => {
    const mine = filmsIn("believe").filter((f) => f.page.startsWith("/study/explorer/watch/")).map((f) => f.slug);
    const explorer = EXPLORER.films.filter((f: { group: string; status: string }) => f.group === "beliefs" && f.status === "finished").map((f: { slug: string }) => f.slug);
    expect(mine).toEqual(explorer);
    const order: string[] = json("client/public/bible/books.json").map((b: { slug: string }) => b.slug);
    const book = new Map<string, string>(EXPLORER.films.map((f: { slug: string; book?: string }) => [f.slug, f.book ?? ""]));
    const at = filmsIn("books").map((f) => order.indexOf(book.get(f.slug) || f.page.split("/").pop()!));
    expect(at.every((n) => n >= 0)).toBe(true);
    expect(at).toEqual([...at].sort((a, b) => a - b));
    expect(filmsIn("books")[0].slug).toBe("book-genesis");
  });

  it("keeps the church history films in the course's order, and the doctrine films in the Study Bible's", () => {
    const lessons: { slug: string; course?: number }[] = json("client/public/history/essays-index.json").essays;
    const lesson = (page: string) => lessons.find((e) => `/theology/history/${e.slug}` === page)?.course ?? -1;
    const course = filmsIn("history").map((f) => lesson(f.page));
    expect(course.every((n) => n > 0)).toBe(true);
    expect(course).toEqual([...course].sort((a, b) => a - b));
    const ids: string[] = json("client/public/bible/doctrines.json").doctrines.map((d: { id: string }) => d.id);
    const doc = filmsIn("believe").filter((f) => f.page.startsWith("/study/bible/doctrines/")).map((f) => ids.indexOf(f.page.split("/").pop()!));
    expect(doc.length).toBeGreaterThan(0);
    expect(doc.every((n) => n >= 0)).toBe(true);
    expect(doc).toEqual([...doc].sort((a, b) => a - b));
  });
});

describe("the counts", () => {
  it("are the data's own everywhere a count of the films is shown", () => {
    expect(FILM_COUNT).toBe(LIVE.length);
    expect(json("client/src/data/narrated-film-count.json").films).toBe(LIVE.length);
    expect(entryById("bible.films")!.count).toEqual({ n: LIVE.length, of: "films" });
  });

  it("are never typed beside the word films in the pages and scripts that show them", () => {
    const typed = /\b\d{2,}\s+(?:short |narrated |Bible |live )*films\b/i;
    for (const file of [
      "client/src/lib/siteCatalog.ts",
      "client/src/pages/explorer/BibleFilms.tsx",
      "client/src/components/NarratedFilmBody.tsx",
      "client/src/components/NarratedFilm.tsx",
      "client/src/pages/Home.tsx",
      "client/src/pages/Study.tsx",
      "client/src/pages/explorer/Watch.tsx",
    ]) {
      const code = text(file).replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "");
      expect(code.match(typed)?.[0], file).toBeUndefined();
    }
  });

  it("keep the welcome film's spoken line true (\"more than a hundred short films\")", () => {
    const intro: string[] = json("client/src/data/site-intro.json").lines;
    if (intro.some((l) => l.includes("more than a hundred short films"))) expect(FILM_COUNT).toBeGreaterThan(100);
  });
});

describe("lengths", () => {
  it("sorts a film into under 2, 2 to 4, or over 4 minutes, the same in the build and the page", () => {
    expect(FILM_LENGTHS).toEqual(LENGTHS);
    for (const s of [0, 56, 119, 120, 121, 239, 240, 241, 600]) expect(lengthOf(s), String(s)).toBe(nodeLengthOf(s));
    expect([lengthOf(119), lengthOf(120), lengthOf(240), lengthOf(241)]).toEqual(["short", "medium", "medium", "long"]);
    for (const l of FILM_LENGTHS) expect(FILMS.some((f) => lengthOf(f.seconds) === l.id), l.id).toBe(true);
  });

  it("says a length plainly", () => {
    expect(clock(245)).toBe("4:05");
    expect(clock(56)).toBe("0:56");
    expect(runningTime([{ seconds: 600 }, { seconds: 600 }] as never)).toBe("About 20 minutes");
    expect(runningTime([{ seconds: 5400 }] as never)).toBe("About 1 and a half hours");
    expect(runningTime([{ seconds: 7200 }] as never)).toBe("About 2 hours");
  });
});

describe("the filter in the address", () => {
  it("reads what it knows and ignores the rest", () => {
    expect(readFilter("series=books&length=short&q=grace")).toEqual({ series: "books", length: "short", q: "grace" });
    expect(readFilter("?series=nonsense&length=epic")).toEqual(NO_FILTER);
    expect(readFilter("")).toEqual(NO_FILTER);
  });

  it("writes an address a film page can link to", () => {
    expect(libraryHref()).toBe("/study/films");
    expect(libraryHref({ series: "history" })).toBe("/study/films?series=history");
    expect(readFilter(libraryHref({ series: "believe", length: "long", q: " the cross " }).split("?")[1])).toEqual({ series: "believe", length: "long", q: "the cross" });
  });

  it("filters by series and by length", () => {
    expect(findFilms(NO_FILTER).length).toBe(FILM_COUNT);
    for (const s of FILM_SERIES) expect(findFilms({ ...NO_FILTER, series: s.id }).map((h) => h.film.slug)).toEqual(s.films);
    const short = findFilms({ ...NO_FILTER, length: "short" });
    expect(short.length).toBe(FILMS.filter((f) => f.seconds < 120).length);
    expect(short.every((h) => h.film.seconds < 120)).toBe(true);
  });
});

describe("search", () => {
  it("finds a film by its title before the words have loaded", () => {
    const hits = findFilms({ ...NO_FILTER, q: "genesis" });
    expect(hits.map((h) => h.film.slug)).toContain("book-genesis");
    expect(hits.every((h) => !h.heard)).toBe(true);
  });

  it("finds a film by a word spoken in it, and shows the line", async () => {
    const words = await loadFilmWords();
    expect(Object.keys(words).length).toBe(FILM_COUNT);
    const slug = "trust-the-bible";
    expect(findFilms({ ...NO_FILTER, q: "telephone" }).length).toBe(0);
    const hit = findFilms({ ...NO_FILTER, q: "telephone" }, words).find((h) => h.film.slug === slug);
    expect(hit?.heard).toMatch(/telephone/i);
  });

  it("ignores case, apostrophes and punctuation, and needs every word typed", async () => {
    const words = await loadFilmWords();
    const a = findFilms({ ...NO_FILTER, q: "Can you TRUST" }).map((h) => h.film.slug);
    expect(a).toContain("trust-the-bible");
    expect(findFilms({ ...NO_FILTER, q: "genesis zzzz" }, words)).toEqual([]);
    expect(findFilms({ ...NO_FILTER, q: "   " }).length).toBe(FILM_COUNT);
  });
});

describe("previous and next in a series", () => {
  it("walks each series from its first film to its last and back", () => {
    for (const s of FILM_SERIES) {
      s.films.forEach((slug, i) => {
        const p = placeInSeries(slug)!;
        expect(p.series.id, slug).toBe(s.id);
        expect(p.at, slug).toBe(i + 1);
        expect(p.prev?.slug ?? null, slug).toBe(s.films[i - 1] ?? null);
        expect(p.next?.slug ?? null, slug).toBe(s.films[i + 1] ?? null);
      });
    }
    expect(placeInSeries("no-such-film")).toBeNull();
  });

  it("opens a film on its own page, at the film", () => {
    for (const f of FILMS) {
      const href = filmPageHref(f);
      expect(href.split("#")[0], f.slug).toBe(f.page);
      if (!f.page.startsWith("/study/explorer/watch/")) expect(href.endsWith("#film"), f.slug).toBe(true);
    }
  });

  it("lists the newest films newest first", () => {
    expect(newestFilms(3).map((f) => f.slug)).toEqual(LIVE.slice(-3).reverse());
  });
});

describe("what this device has watched", () => {
  beforeEach(() => window.localStorage.clear());

  it("keeps where a film was left, and offers it again until it is finished", () => {
    const [a, b] = FILMS;
    expect(noteFilmProgress(a.slug, 31.7, false, 1000)).toBe(true);
    expect(noteFilmProgress(b.slug, 12, false, 2000)).toBe(true);
    expect(noteFilmProgress(FILMS[2].slug, 2, false, 3000)).toBe(true);
    expect(unfinishedFilms(readFilmProgress()).map((u) => [u.film.slug, u.t])).toEqual([
      [b.slug, 12],
      [a.slug, 31],
    ]);
    noteFilmProgress(b.slug, 80, true, 4000);
    expect(readFilmProgress()[b.slug]).toEqual({ t: 0, done: true, at: 4000 });
    expect(unfinishedFilms(readFilmProgress()).map((u) => u.film.slug)).toEqual([a.slug]);
    // watched once stays watched
    noteFilmProgress(b.slug, 20, false, 5000);
    expect(readFilmProgress()[b.slug].done).toBe(true);
  });

  it("starts clean when the stored record is not its own shape", () => {
    window.localStorage.setItem(FILM_PROGRESS_KEY, JSON.stringify({ x: "broken" }));
    expect(readFilmProgress()).toEqual({});
    window.localStorage.setItem(FILM_PROGRESS_KEY, "not json");
    expect(readFilmProgress()).toEqual({});
  });
});
