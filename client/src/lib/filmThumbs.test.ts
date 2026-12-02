/**
 * The film cards' small pictures: a card asks for one only when the list the
 * uploader wrote names it, and the list names nothing the site does not show.
 */
import { describe, expect, it } from "vitest";
import thumbs from "@/data/film-thumbs.json";
import posters from "@/data/film-posters-960.json";
import held from "@/data/shorts.json";
import { cardPicture, hasThumb, posterSet } from "./filmThumbs";
import { FILMS, filmPicture, posterFor } from "./filmLibrary";
import { REMAKES, remakePicture, remakePoster } from "./remakes";
import { SHORTS, shortCover, shortPicture } from "./shorts";

describe("film card pictures", () => {
  it("falls back to the full picture when the store holds no thumbnail", () => {
    const p = cardPicture("films", "no-such-film", "https://x.test/films/no-such-film-poster.jpg");
    expect(p).toEqual({ src: "https://x.test/films/no-such-film-poster.jpg", width: 480, height: 270 });
    expect(cardPicture("shorts", "no-such-short", "https://x.test/shorts/no-such-short-cover.jpg", true)).toEqual({ src: "https://x.test/shorts/no-such-short-cover.jpg", width: 360, height: 640 });
  });

  it("gives every card the thumbnail or the poster, never anything else", () => {
    for (const f of FILMS) expect(filmPicture(f.slug).src).toBe(hasThumb("films", f.slug) ? posterFor(f.slug).replace("-poster.jpg", "-thumb.jpg") : posterFor(f.slug));
    for (const s of SHORTS) expect(shortPicture(s.id).src).toBe(hasThumb("shorts", s.id) ? shortCover(s.id).replace("-cover.jpg", "-thumb.jpg") : shortCover(s.id));
    for (const r of REMAKES) {
      const pic = remakePicture(r);
      expect(pic.src).toBe(hasThumb("remakes", r.slug) ? remakePoster(r.slug).replace("-poster.jpg", "-thumb.jpg") : remakePoster(r.slug));
      expect(pic.width > pic.height).toBe(!r.vertical);
    }
  });

  it("lists a thumbnail only for something the site shows", () => {
    const films = new Set(FILMS.map((f) => f.slug));
    const shorts = new Set(SHORTS.map((s) => s.id));
    const remakes = new Set(REMAKES.map((r) => r.slug));
    expect(thumbs.films.filter((s: string) => !films.has(s))).toEqual([]);
    expect(thumbs.shorts.filter((s: string) => !shorts.has(s))).toEqual([]);
    expect(thumbs.remakes.filter((s: string) => !remakes.has(s))).toEqual([]);
    expect(thumbs.host).toBe(held.host.replace(/\/shorts$/, ""));
  });
});

describe("the player's poster at 960 wide", () => {
  const wide = new Set<string>(posters.films);
  const wideRemakes = new Set<string>(posters.remakes);

  it("lists a copy only for a film the site shows whose poster is wider than tall", () => {
    const films = new Set(FILMS.map((f) => f.slug));
    const remakes = new Set(REMAKES.filter((r) => !r.vertical).map((r) => r.slug));
    expect(posters.films.filter((s: string) => !films.has(s))).toEqual([]);
    expect(posters.remakes.filter((s: string) => !remakes.has(s))).toEqual([]);
    expect(posters.width).toBe(960);
    expect(posters.host).toBe(thumbs.host);
  });

  it("offers the copy beside the full poster only where the list names it, and never for a Short", () => {
    for (const f of FILMS) {
      const set = posterSet("films", f.slug, posterFor(f.slug));
      if (!wide.has(f.slug)) expect(set, f.slug).toBeUndefined();
      else expect(set?.srcSet, f.slug).toBe(`${posterFor(f.slug).replace("-poster.jpg", "-poster-960.jpg")} 960w, ${posterFor(f.slug)} 1920w`);
    }
    for (const r of REMAKES) if (!wideRemakes.has(r.slug)) expect(posterSet("remakes", r.slug, remakePoster(r.slug)), r.slug).toBeUndefined();
    for (const s of SHORTS.slice(0, 5)) expect(posterSet("shorts", s.id, shortCover(s.id))).toBeUndefined();
    expect(posterSet("films", "no-such-film", "https://x.test/films/no-such-film-poster.jpg")).toBeUndefined();
  });
});
