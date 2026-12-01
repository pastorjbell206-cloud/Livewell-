/**
 * /study/films: the film library, and the Bible door's first room (James,
 * 2026-11-25: the films are "the main part of what drops down"; 2026-12-01:
 * "every narrated film should have a place on the site").
 */
import { afterEach, beforeEach, describe, it, expect } from "vitest";
import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";

import { renderWithProviders } from "@/test/harness";
import { doorRooms } from "@/components/art/DoorInside";
import { FILMS, FILM_COUNT, FILM_SERIES, filmPageHref, filmsIn, noteFilmProgress } from "@/lib/filmLibrary";
import { REMAKES, REMAKE_COUNT, remakeHref, remakeKey } from "@/lib/remakes";
import { SHORTS, SHORT_AREAS, SHORT_COUNT, shortHref, shortKey } from "@/lib/shorts";
import NarratedFilm from "@/components/NarratedFilm";
import BibleFilms from "./BibleFilms";

const at = (url: string) => window.history.replaceState({}, "", url);
/** The open library counts all three kinds, each from its own data. */
const IN_THE_LIBRARY = `${FILM_COUNT} films, ${SHORT_COUNT} one-minute answers and ${REMAKE_COUNT} films from James's essays and sermons in the library.`;
const cards = () => Array.from(document.querySelectorAll<HTMLAnchorElement>("a[data-film]"));

beforeEach(() => {
  window.localStorage.clear();
  at("/study/films");
});
afterEach(() => at("/"));

describe("Bible films in the menu", () => {
  it("is the Bible door's first room, with How to study the Bible still third", () => {
    const rooms = doorRooms("bible");
    expect(rooms[0]).toMatchObject({ id: "bible.films", name: "Bible films", href: "/study/films" });
    expect(rooms[0].count).toEqual({ n: FILM_COUNT, of: "films" });
    expect(rooms[2].id).toBe("bible.how-to-study");
    expect(rooms.length).toBeLessThanOrEqual(6);
  });
});

describe("/study/films", () => {
  it("opens on the welcome, the first films, the newest and a shelf for every series", () => {
    renderWithProviders(<BibleFilms />);
    expect(screen.getByRole("heading", { level: 1, name: "Bible films" })).toBeTruthy();
    expect(document.querySelector("[data-home-intro]")).toBeTruthy();
    expect(document.querySelector("video[autoplay]")).toBeNull();
    expect(screen.getByRole("status").textContent).toBe(IN_THE_LIBRARY);
    const first = within(screen.getByRole("list", { name: "The first films to watch" })).getAllByRole("link");
    expect(first.map((a) => a.getAttribute("href"))).toEqual(filmsIn("story").slice(0, 3).map(filmPageHref));
    expect(screen.getByRole("heading", { level: 2, name: "Newest" })).toBeTruthy();
    for (const s of FILM_SERIES) {
      expect(screen.getByRole("heading", { level: 3, name: s.name }), s.id).toBeTruthy();
      expect(screen.getByRole("button", { name: `${s.name} ${s.films.length}` }).getAttribute("aria-pressed")).toBe("false");
    }
    expect(screen.queryByRole("heading", { name: "Continue watching" })).toBeNull();
    expect(screen.getByText(/computer-made voice, not a person\. Nothing plays until you press Play/)).toBeTruthy();
  });

  it("shows a whole series when its chip is pressed, and keeps the choice in the address", async () => {
    renderWithProviders(<BibleFilms />);
    const s = FILM_SERIES.find((x) => x.id === "history")!;
    fireEvent.click(screen.getByRole("button", { name: `${s.name} ${s.films.length}` }));
    await waitFor(() => expect(window.location.search).toBe("?series=history"));
    expect(screen.getByRole("button", { name: `${s.name} ${s.films.length}` }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "All series" }).getAttribute("aria-pressed")).toBe("false");
    expect(cards().map((a) => a.dataset.film)).toEqual(s.films);
    expect(screen.getByRole("status").textContent).toBe(`${s.films.length} films in ${s.name}.`);
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    await waitFor(() => expect(window.location.search).toBe(""));
    expect(screen.getByRole("status").textContent).toBe(IN_THE_LIBRARY);
  });

  it("opens with the filter a link carries, every film of the series linked to its own page", () => {
    at("/study/films?series=reliable&length=short");
    renderWithProviders(<BibleFilms />);
    const want = filmsIn("reliable").filter((f) => f.seconds < 120);
    expect(want.length).toBeGreaterThan(0);
    expect(cards().map((a) => a.getAttribute("href"))).toEqual(want.map(filmPageHref));
    expect(screen.getByRole("button", { name: "Under 2 min" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("heading", { level: 2, name: "Is the Bible reliable?" })).toBeTruthy();
  });

  it("lists every live film when a length is the only filter across all three lengths", () => {
    const seen = new Set<string>();
    for (const l of ["short", "medium", "long"]) {
      at(`/study/films?length=${l}`);
      const r = renderWithProviders(<BibleFilms />);
      for (const a of cards()) seen.add(a.dataset.film!);
      r.unmount();
    }
    expect(seen.size).toBe(FILM_COUNT);
  });

  it("searches titles at once and spoken words once they load, quoting the line that matched", async () => {
    renderWithProviders(<BibleFilms />);
    const box = screen.getByRole("searchbox");
    fireEvent.focus(box);
    fireEvent.change(box, { target: { value: "telephone" } });
    await waitFor(() => expect(document.querySelector('a[data-film="trust-the-bible"]')).toBeTruthy(), { timeout: 4000 });
    expect(document.querySelector('a[data-film="trust-the-bible"]')!.textContent).toMatch(/In the film: “[^”]*telephone/i);
    await waitFor(() => expect(window.location.search).toBe("?q=telephone"));
    fireEvent.change(box, { target: { value: "zzzqqq" } });
    await waitFor(() => expect(screen.getByRole("status").textContent).toBe("No film for “zzzqqq”."));
    expect(screen.getByRole("button", { name: "Show every film" })).toBeTruthy();
  });

  it("has a ninth series, the one-minute answers, by question area, each opening its question page with the Short ready", async () => {
    renderWithProviders(<BibleFilms />);
    const chip = screen.getByRole("button", { name: new RegExp(`^One-minute answers ${SHORT_COUNT}$`) });
    expect(within(document.querySelector("#series-shorts")!).getAllByRole("link").some((a) => a.getAttribute("href") === shortHref(SHORTS[0]))).toBe(true);
    fireEvent.click(chip);
    await waitFor(() => expect(window.location.search).toBe("?series=shorts"));
    expect(chip).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status").textContent).toBe(`${SHORT_COUNT} one-minute answers in the library.`);
    const shorts = Array.from(document.querySelectorAll<HTMLAnchorElement>("a[data-short]"));
    expect(shorts.map((a) => a.getAttribute("href"))).toEqual(SHORTS.map(shortHref));
    for (const a of SHORT_AREAS) expect(screen.getByRole("heading", { level: 3, name: a.title })).toBeInTheDocument();
    expect(cards()).toHaveLength(0);
    expect(document.querySelector("video")).toBeNull();
  });

  it("has a tenth, the films from James's essays and sermons, each opening its own watch page", async () => {
    noteFilmProgress(remakeKey(REMAKES[0].slug), 0, true);
    noteFilmProgress(shortKey(SHORTS[0].id), 0, true);
    at("/study/films?series=remakes");
    renderWithProviders(<BibleFilms />);
    expect(screen.getByRole("heading", { level: 2, name: "From James's essays and sermons" })).toBeInTheDocument();
    const remakes = Array.from(document.querySelectorAll<HTMLAnchorElement>("a[data-remake]"));
    expect(remakes.map((a) => a.getAttribute("href"))).toEqual(REMAKES.map(remakeHref));
    expect(remakes[0]).toHaveTextContent("Watched");
    expect(remakes[1]).not.toHaveTextContent("Watched");
    expect(document.querySelectorAll("a[data-short]")).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Under 2 min" }));
    await waitFor(() => expect(window.location.search).toBe("?series=remakes&length=short"));
    expect(document.querySelectorAll("a[data-remake]")).toHaveLength(REMAKES.filter((r) => r.seconds < 120).length);
  });

  it("finds a one-minute answer by its hook when everything is searched", async () => {
    at(`/study/films?q=${encodeURIComponent("Did Jesus even exist")}`);
    renderWithProviders(<BibleFilms />);
    await waitFor(() => expect(document.querySelector("a[data-short='a01']")).toBeTruthy());
    expect(document.querySelector("a[data-short='a01']")!.getAttribute("href")).toBe("/questions/jesus/did-jesus-exist?short=a01#short-answers");
    expect(Number(screen.getByRole("status").getAttribute("data-found"))).toBeGreaterThan(0);
  });

  it("keeps the two out of the eight series: a series of narrated films lists no Short and no remade film", () => {
    at("/study/films?series=believe");
    renderWithProviders(<BibleFilms />);
    expect(cards().length).toBeGreaterThan(0);
    expect(document.querySelectorAll("a[data-short], a[data-remake]")).toHaveLength(0);
  });

  it("offers a film begun on this device again, and ticks one that was finished", () => {
    const [a, b] = filmsIn("story");
    noteFilmProgress(a.slug, 40, false);
    noteFilmProgress(b.slug, 0, true);
    renderWithProviders(<BibleFilms />);
    const again = screen.getByRole("heading", { level: 2, name: "Continue watching" }).closest("section")!;
    expect(within(again).getByText(/Left at 0:40/)).toBeTruthy();
    expect(again.querySelector(`a[data-film="${a.slug}"]`)).toBeTruthy();
    const first = screen.getByRole("list", { name: "The first films to watch" });
    expect(within(first).getByText("Watched")).toBeTruthy();
  });
});

describe("a narrated film on its page", () => {
  const settle = async () => {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    await waitFor(() => expect(document.querySelector("[data-narrated-film]")).toBeTruthy(), { timeout: 4000 });
  };

  it("offers the film before and after it in its series, and the series in the library", async () => {
    const s = FILM_SERIES.find((x) => x.id === "history")!;
    const [first, second, third] = filmsIn("history");
    renderWithProviders(<NarratedFilm page={second.page} />);
    await settle();
    expect(document.querySelector("video")).toBeNull();
    const nav = screen.getByRole("navigation", { name: `Previous and next film in ${s.name}` });
    expect(within(nav).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual([filmPageHref(first), filmPageHref(third)]);
    expect(screen.getByRole("link", { name: s.name }).getAttribute("href")).toBe("/study/films?series=history");
    expect(screen.getByText(new RegExp(`Film 2 of ${s.films.length} in`))).toBeTruthy();
    expect(screen.getByText(/computer-made voice, not a person/)).toBeTruthy();
  });

  it("offers no further films on a care page", async () => {
    const care = FILMS.filter((f) => f.care);
    expect(care.length).toBeGreaterThan(0);
    renderWithProviders(<NarratedFilm page={care[0].page} />);
    await settle();
    expect(screen.queryByRole("navigation")).toBeNull();
    expect(document.querySelector("[data-film-series]")).toBeNull();
  });

  it("picks a film up where this device left it", async () => {
    const f = filmsIn("history")[0];
    noteFilmProgress(f.slug, 75, false);
    renderWithProviders(<NarratedFilm page={f.page} />);
    await settle();
    expect(screen.getByRole("button", { name: new RegExp(`^Keep watching the film from 1:15: `) })).toBeTruthy();
  });
});
