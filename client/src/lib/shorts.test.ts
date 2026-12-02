/**
 * The one-minute Shorts and the films remade from James's essays and sermons
 * (lib/shorts.ts, lib/remakes.ts, lib/moreFilms.ts), held to the site:
 * the Shorts James is holding are nowhere in the data; every Short belongs to
 * a live question page and has its words; a care page is marked from the
 * page's own text; a remade film is linked only to a page the site has; the
 * counts are the data's own; a search finds a Short by its hook or by a word
 * spoken in it; what was watched joins the films' one record; and the build
 * script's --check holds on a machine without the videos' folder (CI).
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { beforeEach, describe, expect, it } from "vitest";
import { FILM_PROGRESS_KEY, noteFilmProgress, readFilmProgress, unfinishedFilms } from "./filmLibrary";
import { MORE_SERIES, counted, moreById, moreHref, readMore, unfinishedRemakes } from "./moreFilms";
import { REMAKES, REMAKE_COUNT, findRemakes, loadRemakeWords, remakeHref, remakeKey, remakesFor, sourceLine, watchedRemake } from "./remakes";
import { SHORTS, SHORT_AREAS, SHORT_COUNT, areaOf, findShorts, loadShortWords, shortById, shortHref, shortKey, shortsOn, watchedShort } from "./shorts";
import { BOOK_SHELF } from "./bookShelf";
import { isPublicEssayHref } from "./shelf";

const ROOT = path.resolve(__dirname, "../../..");
const json = (rel: string) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
const text = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const HELD = "what-the-bible-says-about-homosexuality";

describe("the Shorts' data", () => {
  it("holds nothing of the Shorts James is holding, in any file the site reads", () => {
    for (const file of ["client/src/data/shorts.json", "client/src/data/short-words.json", "client/src/data/remakes.json", "client/src/data/remake-words.json"]) {
      expect(text(file).includes(HELD), file).toBe(false);
    }
    expect(shortsOn(`/questions/morality/${HELD}`)).toEqual([]);
  });

  it("lists each Short once, on a live question page, with its words", async () => {
    const index = json("client/public/questions/index.json");
    const live = new Set<string>(index.areas.flatMap((a: { slug: string; live: boolean; pieces: { slug: string; live: boolean }[] }) => (a.live ? a.pieces.filter((p) => p.live).map((p) => `/questions/${a.slug}/${p.slug}`) : [])));
    const words = await loadShortWords();
    expect(new Set(SHORTS.map((s) => s.id)).size).toBe(SHORT_COUNT);
    expect(Object.keys(words).sort()).toEqual(SHORTS.map((s) => s.id).sort());
    for (const s of SHORTS) {
      expect(live.has(s.page), `${s.id} -> ${s.page}`).toBe(true);
      expect(s.seconds, s.id).toBeGreaterThan(30);
      expect(s.seconds, s.id).toBeLessThan(120);
      expect(words[s.id].length, s.id).toBeGreaterThan(2);
      expect(s.hookTitle.trim(), s.id).not.toBe("");
    }
    expect(SHORT_AREAS.map((a) => a.slug).sort()).toEqual([...new Set(SHORTS.map(areaOf))].sort());
  });

  it("marks a care page from the page's own words (it sends a reader to Find Help)", () => {
    for (const page of new Set(SHORTS.map((s) => s.page))) {
      const piece = json(`client/public${page}.json`);
      const sends = /\(\/help\)|Find Help/.test(JSON.stringify([piece.shortAnswer, piece.sections, piece.onSite]));
      for (const s of shortsOn(page)) expect(Boolean(s.care), s.id).toBe(sends);
    }
    expect(shortsOn("/questions/morality/abuse-and-cover-up").every((s) => s.care)).toBe(true);
  });

  it("opens a Short on its question page, at the row, ready to play", () => {
    const s = SHORTS[0];
    expect(shortHref(s)).toBe(`${s.page}?short=${s.id}#short-answers`);
    expect(shortById(s.id)).toBe(s);
  });
});

describe("the remade films' data", () => {
  it("gives every film its words, and a page only where the site has one", async () => {
    const words = await loadRemakeWords();
    const shelf = new Set(BOOK_SHELF.map((b) => b.href));
    expect(new Set(REMAKES.map((r) => r.slug)).size).toBe(REMAKE_COUNT);
    for (const r of REMAKES) {
      expect(words[r.slug]?.length, r.slug).toBeGreaterThan(0);
      expect(words[r.slug].every((s) => s.title && s.lines.length > 0), r.slug).toBe(true);
      if (!r.page) continue;
      if (r.page.href.startsWith("/writing/")) expect(isPublicEssayHref(r.page.href), r.slug).toBe(true);
      else expect(shelf.has(r.page.href), `${r.slug} -> ${r.page.href}`).toBe(true);
      expect(remakesFor(r.page.href)).toContain(r);
    }
  });

  it("says what a film was made from in the script's own naming", () => {
    for (const r of REMAKES) expect(sourceLine(r), r.slug).toMatch(/^From (the book|the essay|the sermon|the podcast|a Facebook post of) /);
    expect(remakeHref(REMAKES[0])).toBe(`/study/films/watch/${REMAKES[0].slug}`);
  });
});

describe("the two series in the film library", () => {
  it("count from their own data, and are chosen in the address", () => {
    expect(moreById("shorts")!.count).toBe(json("client/src/data/shorts.json").shorts.length);
    expect(moreById("remakes")!.count).toBe(json("client/src/data/remakes.json").remakes.length);
    expect(MORE_SERIES.map((m) => m.id)).toEqual(["shorts", "remakes"]);
    expect(readMore("series=shorts&q=tomb")).toBe("shorts");
    expect(readMore("series=believe")).toBeNull();
    expect(moreHref("remakes", { length: "long", q: " cross " })).toBe("/study/films?series=remakes&length=long&q=cross");
    expect(counted(moreById("shorts")!, 1)).toBe("1 one-minute answer");
  });

  it("never type a count of them in the pages that show them", () => {
    for (const file of ["client/src/pages/explorer/BibleFilms.tsx", "client/src/components/ShortAnswers.tsx", "client/src/lib/moreFilms.ts", "client/src/pages/explorer/RemakeWatch.tsx"]) {
      const code = text(file).replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "");
      expect(code.match(/\b\d{2,}\s+(?:one-minute |short )*(?:answers|Shorts|films)\b/i)?.[0], file).toBeUndefined();
    }
  });

  it("find a Short by its hook at once, and by a spoken word once the words have loaded", async () => {
    const s = shortById("a01")!;
    expect(findShorts({ length: null, q: "did jesus even exist" }).map((h) => h.short.id)).toContain("a01");
    expect(findShorts({ length: null, q: "tacitus pilate" }).map((h) => h.short.id)).not.toContain("a01");
    const hit = findShorts({ length: null, q: "tacitus pilate" }, await loadShortWords()).find((h) => h.short === s);
    expect(hit?.heard).toContain("Tacitus");
    expect(findShorts({ length: "long", q: "" })).toEqual([]);
    expect(findShorts({ length: "short", q: "" })).toHaveLength(SHORT_COUNT);
  });

  it("find a remade film by its title, and by a spoken word", async () => {
    expect(findRemakes({ length: null, q: "mishpat" }).map((h) => h.remake.slug)).toEqual(["mishpat-a-justice-framework"]);
    const hits = findRemakes({ length: null, q: "hosea" }, await loadRemakeWords());
    expect(hits.some((h) => h.remake.slug === "zanah-a-spiritual-affair" && h.heard)).toBe(true);
  });
});

describe("what this device has watched", () => {
  beforeEach(() => window.localStorage.clear());

  it("joins the films' one record, and leaves the narrated films' own list alone", () => {
    const s = SHORTS[0];
    const r = REMAKES[0];
    expect(noteFilmProgress(shortKey(s.id), 30, true, 1000)).toBe(true);
    expect(noteFilmProgress(remakeKey(r.slug), 42, false, 2000)).toBe(true);
    const progress = readFilmProgress();
    expect(Object.keys(JSON.parse(window.localStorage.getItem(FILM_PROGRESS_KEY)!)).sort()).toEqual([`remake:${r.slug}`, `short:${s.id}`].sort());
    expect(watchedShort(progress, s.id)).toBe(true);
    expect(watchedRemake(progress, r.slug)).toBe(false);
    expect(unfinishedRemakes(progress).map((u) => [u.remake.slug, u.t])).toEqual([[r.slug, 42]]);
    expect(unfinishedFilms(progress)).toEqual([]);
    noteFilmProgress(remakeKey(r.slug), 0, true, 3000);
    expect(unfinishedRemakes(readFilmProgress())).toEqual([]);
  });
});

describe("scripts/build-shorts.mjs --check", () => {
  it("holds the committed data to the site on a machine without the videos' folder", () => {
    const out = execFileSync("node", [path.join(ROOT, "scripts/build-shorts.mjs"), "--check"], { env: { ...process.env, LIVEWELL_SHORTS_SRC: path.join(ROOT, "no-such-folder") }, encoding: "utf8" });
    expect(out).toContain(`${SHORT_COUNT} Shorts, ${REMAKE_COUNT} remade films`);
  });

  it("refuses the held Shorts by id, whatever is in the folder", async () => {
    const { isHeld, HELD_PAGES } = await import("../../../scripts/lib/shorts-source.mjs");
    for (const n of [1, 2, 3]) expect(isHeld(`morality__${HELD}__${n}`)).toBe(true);
    expect(isHeld("a01")).toBe(false);
    expect(HELD_PAGES).toContain(`/questions/morality/${HELD}`);
  });
});
