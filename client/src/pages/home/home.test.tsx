/**
 * Home's Find and tonight (U18), with the clock set and this device's storage
 * seeded: tonight's devotion by name from the year map alone (no fetch), the
 * Advent line in its window, Continue only when there is something to pick
 * up again, nothing at all when there is nothing to show, the Family door,
 * and one field that sends a reference to the verse and anything else to
 * /search, its parser loaded on focus.
 */
import { ACADEMY_LINE } from "@/lib/academy";
import { DISCIPLINES } from "../preview/disciplines";
import { describe, it, expect, vi, afterEach } from "vitest";
import { screen, fireEvent, waitFor, within } from "@testing-library/react";
import fs from "node:fs";
import path from "node:path";

import { renderWithProviders, offlineFetch } from "@/test/harness";
import Home from "../Home";
import { homeTonight } from "./HomeTonight";
import { LATEST_COUNT, committedLatest, latestFrom, longDate } from "./HomeLatest";
import { LATEST_CUTOFF, SHELF_ESSAYS, isPublicEssay } from "@/lib/shelf";
import { devotionHref, tonightOn } from "@/lib/familyTable";
import { BOOK_SHELF, shelfBook } from "@/lib/bookShelf";
import { HOME_BOOK_ORDER } from "./HomeBooks";

/** Noon on a calendar day in the reader's own time zone. */
function setToday(y: number, m: number, d: number) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(y, m - 1, d, 12));
}

/** The tonight line loads on its own after first paint (Home.tsx); wait until its slot is filled. */
const tonightSettled = () => waitFor(() => expect(document.querySelector(".home-tonight--slot")).toBeNull());

function renderHome() {
  const fetch = vi.fn(offlineFetch());
  vi.stubGlobal("fetch", fetch);
  renderWithProviders(<Home />);
  return fetch;
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  window.localStorage.clear();
  window.history.replaceState(null, "", "/");
});

const said = (date: string) => {
  const { tonight, advent } = homeTonight(date);
  return {
    tonight: tonight && `${tonight.lead} ${tonight.title}${tonight.after}.`,
    href: tonight?.href,
    advent: advent && `${advent.lead} ${advent.link}.`,
  };
};

describe("homeTonight", () => {
  it("names the week's devotion on an ordinary night", () => {
    expect(said("2026-10-27")).toEqual({
      tonight: "Tonight at the table: Strong Enough to Be Gentle.",
      href: "/family/devotions/gentleness",
      advent: null,
    });
  });

  it("names a day of a daily set, and says which set", () => {
    expect(said("2027-03-26")).toMatchObject({ tonight: "Tonight at the table: It Is Finished, a reading for Holy Week.", href: "/family/devotions/holy-week-6" });
    expect(said("2026-11-26").tonight).toBe("Tonight at the table: His Love Lasts Forever, a reading for Thanksgiving week.");
  });

  it("puts the Advent line beneath Thanksgiving week's devotion before Advent", () => {
    expect(said("2026-11-22")).toEqual({
      tonight: "Tonight at the table: Thanks in the Middle of It, a reading for Thanksgiving week.",
      href: "/family/devotions/thanksgiving-3",
      advent: "Advent begins Sunday, November 29. The family Advent calendar runs from December 1 to Christmas: see the readings.",
    });
  });

  it("says when the calendar starts on Advent Sunday and the nights before December 1, and names its first reading", () => {
    // The walk's polish (2026-11-23): no reading is tonight's on these nights, since the
    // calendar's days are dates; Home says what /family's card says, with one tap to the first reading.
    for (const date of ["2026-11-29", "2026-11-30"]) {
      expect(tonightOn(date)).toBeNull();
      expect(said(date)).toEqual({
        tonight: "Advent has begun. The family Advent calendar starts Tuesday, December 1, with The Long Wait Begins.",
        href: devotionHref("advent-1"),
        advent: null,
      });
    }
    // December 1 names it by its date, as before.
    expect(said("2026-12-01").tonight).toBe("Tonight at the table: The Long Wait Begins, December 1 in the family Advent calendar.");
    // The nights after Christmas in Advent's last week take next week's devotion, begun early.
    expect(said("2026-12-26")).toEqual({
      tonight: "Tonight at the table: Made on Purpose.",
      href: devotionHref(tonightOn("2026-12-27")!.id),
      advent: null,
    });
  });

  it("names the day of the Advent calendar, in U13's words", () => {
    expect(said("2026-12-06")).toEqual({
      tonight: "Tonight at the table: A Child Is Given, December 6 in the family Advent calendar.",
      href: "/family/devotions/advent-6",
      advent: null,
    });
    expect(said("2026-12-25").tonight).toBe("Christmas Day at the table: He Is Here, December 25 in the family Advent calendar.");
    // A year whose calendar starts before Advent Sunday says so first.
    expect(said("2028-12-01").tonight).toBe("Advent begins Sunday, December 3. Tonight at the table: The Long Wait Begins, December 1 in the family Advent calendar.");
  });

  it("is empty off the map", () => {
    expect(homeTonight("2040-01-01")).toEqual({ tonight: null, advent: null });
  });

  it("never carries an em-dash", () => {
    const day = new Date("2026-10-01T12:00:00Z");
    const end = new Date("2027-12-31T12:00:00Z");
    while (day <= end) {
      const s = said(day.toISOString().slice(0, 10));
      expect(`${s.tonight ?? ""} ${s.advent ?? ""}`).not.toContain("—");
      day.setUTCDate(day.getUTCDate() + 1);
    }
  });
});

describe("Home's tonight line", () => {
  it("names tonight's devotion and links its page, without fetching anything for it", async () => {
    setToday(2026, 10, 27);
    const fetch = renderHome();
    expect(await screen.findByTestId("home-tonight")).toHaveTextContent("Tonight at the table: Strong Enough to Be Gentle.");
    expect(screen.getByRole("link", { name: "Strong Enough to Be Gentle" })).toHaveAttribute("href", "/family/devotions/gentleness");
    expect(fetch.mock.calls.map(([url]) => String(url)).filter((u) => u.includes("family"))).toEqual([]);
    expect(screen.queryByTestId("home-continue")).toBeNull();
  });

  it("offers Continue beside it when this device has a self-check left part-way", async () => {
    setToday(2026, 10, 27);
    window.localStorage.setItem("livewell-progress-life-audit", JSON.stringify({ answers: { 0: 4 }, step: 2, savedAt: "2026-10-26T20:00:00.000Z" }));
    renderHome();
    expect(await screen.findByRole("link", { name: "Continue a Quick Check on Eight Areas of Life" })).toHaveAttribute("href", "/tools/life-audit");
  });

  it("shows nothing at all when there is nothing to show", async () => {
    setToday(2040, 1, 1);
    const { container } = renderWithProviders(<Home />);
    await tonightSettled();
    expect(container.querySelector(".home-tonight")).toBeNull();
  });

  it("stays out of the entry script, and its slot holds one line", () => {
    // Home is in the entry every route loads; the line, the year map, and Continue are not.
    const home = fs.readFileSync(path.resolve(__dirname, "../Home.tsx"), "utf8");
    expect(home).not.toMatch(/^import[^;]*from "\.\/home\/HomeTonight";/m);
    expect(home).toContain('import("./home/HomeTonight")');
    // The slot is one .home-tonight__line tall, so the doors do not move when the line arrives.
    const css = fs.readFileSync(path.resolve(__dirname, "../../index.css"), "utf8");
    expect(css).toMatch(/\.home-tonight__line\{[^}]*font-size:17px;line-height:1\.6;/);
    expect(css).toContain(".home-tonight--slot{min-height:calc(17px * 1.6)}");
  });
});

describe("Home's sections", () => {
  it("are the hero, the email field, the books, the films, the Academy, a hard question and tonight at the table", () => {
    // The email band sits under the hero, then the books, then the films. The hero itself is unchanged.
    setToday(2026, 10, 27);
    const fetch = renderHome();
    const sections = Array.from(document.querySelectorAll("main > section, main section.home-sec, main section.home-hero"));
    expect(sections).toHaveLength(7);
    expect(sections[0].classList.contains("home-hero")).toBe(true);
    const signup = screen.getByRole("region", { name: "New essays, sent to you." });
    expect(sections[1]).toBe(signup);
    const books = screen.getByRole("region", { name: "Books by James C. Bell" });
    expect(sections[2]).toBe(books);
    expect(sections[3]).toBe(screen.getByRole("region", { name: "Press play on the whole story." }));
    expect(signup.querySelector(".home-hero")).toBeNull();
    const form = signup.querySelector("form.ss-form") as HTMLFormElement;
    expect(form.method).toBe("post");
    expect(form.getAttribute("action")).toBe("https://jamesbell333289.substack.com/api/v1/free?nojs=true");
    const email = form.querySelector('input[name="email"]') as HTMLInputElement;
    expect(email.type).toBe("email");
    expect(email.required).toBe(true);
    expect(within(signup).getByRole("link", { name: "Read on Substack first" }).getAttribute("href")).toBe("https://substack.com/@jamesbell333289");
    expect(within(signup).getByRole("link", { name: "Read on Substack first" }).getAttribute("target")).toBe("_blank");
    form.addEventListener("submit", (e) => e.preventDefault());
    email.value = "reader@example.com";
    fireEvent.submit(form);
    const urls = fetch.mock.calls.map(([url]) => String(url));
    expect(urls.some((u) => u.includes("subscribers.subscribe"))).toBe(false);
    expect(books).toHaveTextContent("Three books coming to Amazon, and ebooks you can read today.");
    const covers = within(books).getAllByRole("link").filter((a) => a.querySelector("img"));
    expect(covers.map((a) => a.getAttribute("href"))).toEqual([
      "/books/blind-spots",
      "/books/a-higher-allegiance",
      "/books/why-believe",
    ]);
    expect(covers.map((a) => a.textContent)).toEqual(["Blind Spots", "A Higher Allegiance", "Why Believe?"]);
    for (const img of covers.map((a) => a.querySelector("img")!)) {
      expect(img.getAttribute("alt")).toMatch(/^Cover of /);
      expect(img.getAttribute("loading")).toBe("lazy");
      expect(img.getAttribute("width")).toBe("400");
      expect(img.getAttribute("height")).toBe("640");
    }
    expect(within(books).getByRole("link", { name: "About Blind Spots" }).getAttribute("href")).toBe("/books/blind-spots");
    expect(within(books).getByRole("link", { name: "Ebooks you can read today" }).getAttribute("href")).toBe("/books");
    expect(screen.queryByRole("region", { name: "Where to begin." })).toBeNull();
    const academy = screen.getByRole("region", { name: "Five levels, one road." });
    expect(academy).toHaveTextContent(ACADEMY_LINE);
    expect(within(academy).getByRole("link", { name: "Open the Academy" }).getAttribute("href")).toBe("/academy");
  });

  it("lists every shelf book once, and no title that is not on the shelf", () => {
    expect(new Set(HOME_BOOK_ORDER)).toEqual(new Set(BOOK_SHELF.map((b) => b.slug)));
    for (const slug of HOME_BOOK_ORDER) expect(shelfBook(slug).href).toBe(`/books/${slug}`);
  });
});

describe("Home's latest writing", () => {
  const DAY = 86_400_000;
  const at = (iso: string) => Date.parse(iso);

  it("lists public essays only, newest first, each with its date", () => {
    const live = SHELF_ESSAYS.filter((e) => isPublicEssay(e.slug)).slice(0, 2);
    expect(live).toHaveLength(2);
    const retired = { slug: "an-essay-off-the-shelf", title: "Off the shelf", publishedAt: "2026-01-05T00:00:00.000Z" };
    // Dated a day after the newest committed essay, so a newly landed essay can never outrank it.
    const newest = Math.max(LATEST_CUTOFF, ...committedLatest().map((e) => e.time));
    const fresh = { slug: "a-post-from-the-admin", title: "A new post", publishedAt: new Date(newest + DAY).toISOString() };
    const rows = [
      { slug: live[0].slug, title: live[0].title, publishedAt: "2025-03-02T00:00:00.000Z" },
      retired,
      { slug: live[1].slug, title: live[1].title, publishedAt: null, createdAt: "2025-06-09T00:00:00.000Z" },
      fresh,
    ];
    const latest = latestFrom(rows);
    expect(latest[0]).toEqual({ slug: fresh.slug, title: fresh.title, time: at(fresh.publishedAt) });
    expect(latest.map((e) => e.slug)).not.toContain(retired.slug);
    expect(latest.length).toBeLessThanOrEqual(LATEST_COUNT);
    expect(latest.map((e) => e.time)).toEqual([...latest.map((e) => e.time)].sort((a, b) => b - a));
    // An essay the database dated keeps that date (createdAt when it was never stamped published).
    const second = latest.find((e) => e.slug === live[1].slug);
    if (second) expect(second.time).toBe(at("2025-06-09T00:00:00.000Z"));
    expect(longDate(at("2026-10-27T00:00:00.000Z"))).toBe("October 27, 2026");
  });

});

describe("Find on Home", () => {
  const field = () => screen.getByRole("searchbox", { name: "Look up a passage or ask a question" });

  it("is one labelled field in a search landmark", () => {
    renderHome();
    expect(screen.getByRole("search", { name: "Look up a passage or ask a question" })).toContainElement(field());
    expect(screen.getByRole("button", { name: "Find" })).toBeTruthy();
  });

  it("offers the passage as it is typed, once focused", async () => {
    renderHome();
    fireEvent.focus(field());
    fireEvent.change(field(), { target: { value: "jn 3 16" } });
    // The parser is a lazy import; under a full, parallel run it can take a few seconds.
    expect(await screen.findByRole("link", { name: "Open John 3:16 in the Study Bible" }, { timeout: 5000 })).toHaveAttribute("href", "/study/bible/john/3#v16");
  });

  it("sends a reference to the verse", async () => {
    renderHome();
    fireEvent.change(field(), { target: { value: "John 3:16" } });
    fireEvent.submit(field());
    await waitFor(() => expect(`${window.location.pathname}${window.location.hash}`).toBe("/study/bible/john/3#v16"));
  });

  it("sends a question to search", async () => {
    renderHome();
    fireEvent.change(field(), { target: { value: "is america a christian nation" } });
    fireEvent.submit(field());
    await waitFor(() => expect(window.location.pathname).toBe("/search"));
    expect(new URLSearchParams(window.location.search).get("q")).toBe("is america a christian nation");
  });

  it("stays put when nothing is typed", async () => {
    renderHome();
    fireEvent.submit(field());
    await new Promise((r) => setTimeout(r, 20));
    expect(window.location.pathname).toBe("/");
  });
});

describe("the welcome film in Home's hero", () => {
  it("comes first, loads nothing until asked, and starts inside the tap", () => {
    const play = vi.spyOn(window.HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
    renderHome();
    const hero = document.querySelector(".home-hero")!;
    // The film first (James, 2026-12-07: "when people open it, that's the first thing they see"), then the headline and Find.
    const film = hero.querySelector(".home-film")!;
    expect(film.compareDocumentPosition(hero.querySelector(".home-hero__title")!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(film.compareDocumentPosition(hero.querySelector(".home-find")!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(film.compareDocumentPosition(hero.querySelector(".hero-steps")!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const video = hero.querySelector("video")!;
    expect(video.getAttribute("preload")).toBe("none");
    expect(video.controls).toBe(false);
    // The inline drawing must leave with the play button even when motion is reduced.
    expect(hero.querySelector(".home-hero__art")).toBeTruthy();
    // The only pictures in the hero are the steps' film stills, which wait until they are near.
    expect(hero.querySelector(".home-film img")).toBeNull();
    for (const img of Array.from(hero.querySelectorAll("img"))) expect(img.closest(".hero-step__art") && img.getAttribute("loading")).toBe("lazy");
    expect(video.getAttribute("poster")).toBeNull();
    expect(hero.querySelector(".home-film__title")?.textContent).toBe("Welcome to LiveWell");
    fireEvent.click(screen.getByRole("button", { name: /^Play the welcome: Welcome to LiveWell/ }));
    // One tap: the film plays from inside it, with its own controls, and the poster button is gone.
    expect(play).toHaveBeenCalledTimes(1);
    expect(video.controls).toBe(true);
    expect(hero.querySelector(".home-film__play")).toBeNull();
    expect(hero.querySelector(".home-hero__art")).toBeNull();
    play.mockRestore();
  });

  it("has the Captions switch every film has, and asks for its captions only once the film is started", () => {
    const play = vi.spyOn(window.HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
    window.localStorage.removeItem("livewell-captions-v1");
    renderHome();
    const hero = document.querySelector(".home-hero")!;
    const cc = within(hero as HTMLElement).getByRole("button", { name: /^Captions/ });
    expect(cc.getAttribute("aria-pressed")).toBe("false");
    // Nothing of the captions is in the page until the film is asked for.
    expect(hero.querySelector("track")).toBeNull();
    fireEvent.click(cc);
    expect(cc.getAttribute("aria-pressed")).toBe("true");
    expect(JSON.parse(window.localStorage.getItem("livewell-captions-v1")!)).toBe(true);
    expect(hero.querySelector("track")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^Play the welcome: Welcome to LiveWell/ }));
    const track = hero.querySelector("track")!;
    expect(track.getAttribute("src")).toBe("/captions/films/livewell-welcome-2.vtt");
    expect(track.getAttribute("kind")).toBe("captions");
    window.localStorage.removeItem("livewell-captions-v1");
    play.mockRestore();
  });
});
