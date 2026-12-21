/**
 * The site's front matter: the header and footer drawn from the site
 * catalogue, the home page, the two hubs, and every place that points a
 * reader at a book. These hold the shape James approved on 2026-11-18: seven
 * doors (Bible, History, Questions, Family, Tools, Essays, About), six rooms
 * or fewer behind each, Find Help one click away everywhere, links only to
 * routes that exist, and book links only to titles on the /books shelf. The
 * catalogue's own rules (counts, one name per address) are in
 * siteCatalog.test.ts.
 */
import { DISCIPLINES } from "@/pages/preview/disciplines";
import filmHeads from "@/data/narrated-film-heads.json";
import filmPages from "@/data/narrated-film-pages.json";
import { ACADEMY_PROGRAMS, ACADEMY_ROOMS, MENU_DOORS } from "@/components/nav/menu";
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { act, fireEvent, screen, within } from "@testing-library/react";

import { renderWithProviders, offlineFetch } from "@/test/harness";
import { HELP_LINK, LIBRARY_LINK, SEARCH_SHORTCUTS, SITE_NAV_GROUPS, headerLinks, soleHeaderLink } from "./siteNav";
import { DOORS, EVERYTHING_ENTRY } from "./siteCatalog";
import { GIVING, supportRooms } from "./giving";
import { BOOK_SHELF, isShelfBookHref } from "./bookShelf";
import { SHELF_ESSAYS } from "./shelf";
import { HOME_HEADLINE, HOME_LINE, HOME_ORIENT_LINE, HOME_ORIENT_TITLE } from "./positioning";
import { ANSWERS } from "@/data/answers";
import { bookFor } from "@/components/KeepReadingBook";
import MinimalNav from "@/components/MinimalNav";
import Footer from "@/components/Footer";
import Home from "@/pages/Home";
import Study from "@/pages/Study";
import Resources from "@/pages/Resources";

const ROOT = path.resolve(__dirname, "../../..");
const APP = fs.readFileSync(path.join(ROOT, "client/src/App.tsx"), "utf8");
const ROUTES = Array.from(APP.matchAll(/<Route\s+path="([^"]+)"/g), (m) => m[1]);

/** True when an internal href (query and hash dropped) matches a route in App.tsx. */
function isRoute(href: string): boolean {
  const target = href.split("#")[0].split("?")[0];
  return ROUTES.some((p) => {
    const rx = new RegExp(
      "^" +
        p
          .replace(/\/\*\?$/, "(?:/.*)?")
          .replace(/:[A-Za-z0-9_]+/g, "[^/]+")
          .replace(/\*/g, ".*") +
        "/?$"
    );
    return rx.test(target);
  });
}

const internal = (href: string) => href.startsWith("/");

const group = (title: string) => SITE_NAV_GROUPS.find((g) => g.title === title)!;
/** The bar's six doors (James, 2026-11-27; components/nav/menu.ts). */
afterEach(() => {
  vi.unstubAllGlobals();
  window.history.pushState({}, "", "/");
});

describe("the nav map", () => {
  it("has the seven doors James chose on 2026-11-18, in order", () => {
    expect(SITE_NAV_GROUPS.map((g) => g.title)).toEqual(["Bible", "History", "Questions", "Family", "Tools", "Essays", "About"]);
  });

  it("opens every door but Essays as a panel led by its own page, with six rooms or fewer", () => {
    const leads: Record<string, string> = { Bible: "/study", History: "/theology/history", Questions: "/topics", Family: "/family", Tools: "/tools", About: "/about" };
    for (const g of SITE_NAV_GROUPS) {
      if (g.title === "Essays") {
        expect(soleHeaderLink(g)?.href).toBe("/writing");
        continue;
      }
      expect(soleHeaderLink(g), g.title).toBeNull();
      expect(headerLinks(g)[0].href, g.title).toBe(leads[g.title]);
      expect(headerLinks(g).length - 1, g.title).toBeLessThanOrEqual(6);
    }
  });

  it("points every internal link at a route that exists", () => {
    const links = [...SITE_NAV_GROUPS.flatMap((g) => g.links), HELP_LINK, LIBRARY_LINK, ...SEARCH_SHORTCUTS];
    const dead = links.filter((l) => internal(l.href) && !isRoute(l.href)).map((l) => l.href);
    expect(dead).toEqual([]);
  });

  it("offers Everything on LiveWell and Find Help among the search shortcuts", () => {
    const hrefs = SEARCH_SHORTCUTS.map((l) => l.href);
    expect(hrefs).toContain("/explore");
    expect(hrefs).toContain("/help");
    expect(SEARCH_SHORTCUTS.length).toBeLessThanOrEqual(8);
  });

  it("keeps Books, Speaking, Find James, Contact and Subscribe under About, and no link to the pastors' network", () => {
    // Support this work follows Subscribe only once giving is open (lib/giving.json).
    expect(headerLinks(group("About")).map((l) => l.href)).toEqual(["/about", "/books", "/speaking", "/connect", "/contact", "/subscribe", ...supportRooms(GIVING.open).map((r) => r.href)]);
    // James, 2026-11-17: the Pastors Connection Network stays outside this site.
    expect(SITE_NAV_GROUPS.flatMap((g) => g.links).some((l) => /pastorsconnection/i.test(l.href + l.label.replace(/\s/g, "")))).toBe(false);
  });
});

describe("the header", () => {
  it("renders five items, search and Subscribe, with LiveWell alone as the name", () => {
    renderWithProviders(<MinimalNav />);
    expect(screen.getByRole("link", { name: "LiveWell, home" }).textContent).toBe("LiveWell");
    expect(screen.getByRole("link", { name: /^Bible/ }).getAttribute("href")).toBe("/study/bible");
    expect(screen.getByRole("link", { name: "Essays" }).getAttribute("href")).toBe("/writing");
    for (const name of ["Explore", "Books & Guides", "About"]) {
      expect(screen.getByRole("button", { name: new RegExp(`^${name}$`) }).getAttribute("aria-expanded"), name).toBe("false");
    }
    expect(screen.getAllByRole("button", { name: /search/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: "Subscribe" })[0].getAttribute("href")).toBe("/subscribe");
  });

  it("builds every room from a real page, the Academy's rooms from its programs' own titles", () => {
    for (const d of MENU_DOORS) {
      expect(isRoute(d.page.href), d.page.href).toBe(true);
      for (const r of d.rooms) expect(isRoute(r.href), `${d.name}: ${r.href}`).toBe(true);
    }
    const academy = JSON.parse(fs.readFileSync(path.join(ROOT, "client/public/academy/programs.json"), "utf8"));
    const programs = academy.programs as { slug: string; title: string; beside?: boolean }[];
    // The Academy's rooms: each level by its own title, then the programs beside the road.
    const levels = academy.levels as { n: number; title: string }[];
    expect(ACADEMY_ROOMS.slice(0, levels.length).map((r) => r.name)).toEqual(levels.map((l) => `Level ${l.n}: ${l.title}`));
    expect(ACADEMY_ROOMS.slice(levels.length).map((r) => r.href)).toEqual(programs.filter((p) => p.beside).map((p) => `/academy/${p.slug}`));
    expect(ACADEMY_PROGRAMS.map((p) => p.slug).sort()).toEqual(programs.map((p) => p.slug).sort());
    for (const p of ACADEMY_PROGRAMS) expect(programs.find((x) => x.slug === p.slug)?.title, p.slug).toBe(p.title);
    expect(MENU_DOORS[0].rooms.map((r) => r.href)).toEqual(DISCIPLINES.map((d) => `/explore/${d.id}`));
  });

  it("opens Explore on three columns, and Books and About on their own links", () => {
    renderWithProviders(<MinimalNav />);
    fireEvent.click(screen.getByRole("button", { name: /^Explore$/ }));
    const explore = document.getElementById("sn-panel-explore")!;
    expect(within(explore).getByText("Bible & Theology")).toBeTruthy();
    expect(within(explore).getByText("Everyday Life & Family")).toBeTruthy();
    expect(within(explore).getByText("Start Here / Pathways")).toBeTruthy();
    expect(within(explore).getByRole("link", { name: /Study Bible/ }).getAttribute("href")).toBe("/study/bible");
    expect(within(explore).getByRole("link", { name: /Find Help/ }).getAttribute("href")).toBe("/help");
    fireEvent.click(screen.getByRole("button", { name: /^Books & Guides$/ }));
    const books = document.getElementById("sn-panel-books")!;
    expect(within(books).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/books", "/studyguides", "/books/reviews"]);
    fireEvent.click(screen.getByRole("button", { name: /^About$/ }));
    const about = document.getElementById("sn-panel-about")!;
    expect(within(about).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/about", "/speaking", "/contact"]);
  });

  it("keeps a menu open when a mouse hovers and then clicks it", () => {
    renderWithProviders(<MinimalNav />);
    const books = screen.getByRole("button", { name: /^Books & Guides$/ });
    fireEvent.mouseEnter(books.parentElement!);
    expect(document.getElementById("sn-panel-books")).not.toBeNull();
    fireEvent.click(books);
    expect(document.getElementById("sn-panel-books")).not.toBeNull();
    fireEvent.click(books);
    expect(document.getElementById("sn-panel-books")).toBeNull();
  });

  it("works by keyboard: arrows between items, Down into Explore, Escape back", () => {
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(0);
      return 0;
    });
    renderWithProviders(<MinimalNav />);
    const explore = screen.getByRole("button", { name: /^Explore$/ });
    explore.focus();
    fireEvent.keyDown(explore, { key: "ArrowRight" });
    expect(document.activeElement).toBe(screen.getByRole("link", { name: /^Bible/ }));
    fireEvent.keyDown(explore, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /^About$/ }));
    explore.focus();
    act(() => {
      fireEvent.keyDown(explore, { key: "ArrowDown" });
    });
    const panel = document.getElementById("sn-panel-explore")!;
    expect(panel).not.toBeNull();
    const links = within(panel).getAllByRole("link");
    links[0].focus();
    fireEvent.keyDown(links[0], { key: "ArrowDown" });
    expect(document.activeElement).toBe(links[1]);
    fireEvent.keyDown(links[1], { key: "End" });
    expect(document.activeElement).toBe(links[links.length - 1]);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(document.getElementById("sn-panel-explore")).toBeNull();
    expect(document.activeElement).toBe(explore);
    vi.restoreAllMocks();
  });

  it("marks the item that holds the page in view", () => {
    const cases = [
      ["/books/why-believe", "Books & Guides"],
      ["/writing", "Essays"],
      ["/family/tonight", "Explore"],
      ["/study/bible/john/3", "Bible"],
      ["/studyguides", "Books & Guides"],
      ["/about", "About"],
      ["/speaking", "About"],
      ["/help", "Explore"],
    ] as const;
    for (const [where, item] of cases) {
      window.history.pushState({}, "", where);
      const { unmount } = renderWithProviders(<MinimalNav />);
      const marked =
        screen.queryByRole("button", { name: new RegExp(`^${item}$`) })?.getAttribute("aria-current") === "true" ||
        screen.queryByRole("link", { name: item === "Bible" ? /^Bible/ : item })?.getAttribute("aria-current") === "page";
      expect(marked, where).toBe(true);
      unmount();
    }
  });
});

describe("the phone sheet", () => {
  it("opens a full drawer with search first, then the five items, Find Help and Subscribe", () => {
    renderWithProviders(<MinimalNav />);
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const sheet = document.getElementById("mobile-nav-panel")!;
    expect(within(sheet).getByRole("searchbox", { name: "Search LiveWell" })).toBeTruthy();
    expect(within(sheet).getByRole("link", { name: "Bible" }).getAttribute("href")).toBe("/study/bible");
    expect(within(sheet).getByRole("link", { name: "Essays" }).getAttribute("href")).toBe("/writing");
    for (const [name, href] of [["Find Help", "/help"], ["My Library", "/my-library"], [EVERYTHING_ENTRY.name, "/explore"], ["Subscribe", "/subscribe"], ["Read the Study Bible", "/study/bible"]]) {
      expect(within(sheet).getAllByRole("link", { name }).some((a) => a.getAttribute("href") === href), name).toBe(true);
    }
  });
});

describe("the footer", () => {
  it("shows four columns, then Find Help and the legal line", () => {
    renderWithProviders(<Footer />);
    const footer = screen.getByRole("contentinfo");
    for (const title of ["Read & Study", "Publishing", "Start Here", "LiveWell"]) {
      expect(within(footer).getByRole("heading", { name: title })).toBeTruthy();
    }
    for (const [name, href] of [["Find Help", "/help"], ["My Library", "/my-library"], ["Explore", "/explore"], ["Downloads", "/downloads"], ["Privacy", "/privacy"], ["Terms", "/terms"], ["Accessibility", "/accessibility"], ["Book reviews", "/books/reviews"]]) {
      const found = within(footer).getAllByRole("link", { name });
      expect(found.some((a) => a.getAttribute("href") === href), name).toBe(true);
    }
    expect(footer.querySelector(".follow-row")).not.toBeNull();
  });
});

describe("book links", () => {
  it("lists the /books shelf as real routes with real covers", () => {
    for (const b of BOOK_SHELF) {
      expect(isRoute(b.href), b.href).toBe(true);
      expect(fs.existsSync(path.join(ROOT, "client/public", b.cover)), b.cover).toBe(true);
      expect(fs.existsSync(path.join(ROOT, "client/public", b.thumb)), b.thumb).toBe(true);
    }
  });

  it("sends /answers only to shelf books", () => {
    for (const a of ANSWERS) {
      if (a.bookHref === undefined) {
        expect(a.bookTitle, a.slug).toBeUndefined();
        continue;
      }
      expect(isShelfBookHref(a.bookHref), `${a.slug} → ${a.bookHref}`).toBe(true);
      expect(BOOK_SHELF.find((b) => b.href === a.bookHref)?.title).toBe(a.bookTitle);
    }
  });

  it("ends an essay only with a shelf book, or with none when nothing fits", () => {
    for (const e of SHELF_ESSAYS) {
      const book = bookFor({ slug: e.slug, pillar: null });
      if (book) expect(isShelfBookHref(book.href), e.slug).toBe(true);
    }
    expect(bookFor({ slug: "when-the-church-married-empire" })?.slug).toBe("a-higher-allegiance");
    expect(bookFor({ slug: "the-monster-is-never-the-one-in-the" })?.slug).toBe("blind-spots");
    expect(bookFor({ slug: "does-god-actually-exist" })?.slug).toBe("why-believe");
    expect(bookFor({ slug: "conscience-outsourced-to-party", pillar: "politics" })?.slug).toBe("a-higher-allegiance");
    expect(bookFor({ slug: "a-marriage-essay", pillar: "marriage" })).toBeNull();
    expect(bookFor({ slug: "some-essay", pillar: null })).toBeNull();
  });
});

describe("the home page", () => {
  it("opens with one headline, one sentence, two actions and four paths, and keeps the film", () => {
    vi.stubGlobal("fetch", offlineFetch());
    renderWithProviders(<Home />);
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1.textContent).toBe(HOME_ORIENT_TITLE);
    expect(document.querySelector(".home-hero__line")?.textContent).toBe(HOME_ORIENT_LINE);
    expect(screen.getByRole("link", { name: "Open the Bible" }).getAttribute("href")).toBe("/study/bible");
    expect(screen.getAllByRole("link", { name: "Start here" }).some((a) => a.getAttribute("href") === "/start")).toBe(true);
    for (const [name, href] of [["New to Faith", "/tracks/new-to-this"], ["Bible Study", "/study/bible"], ["Books & Guides", "/books"], ["For Pastors", "/help/pastors"]]) {
      expect(screen.getByRole("link", { name: new RegExp(name) }).getAttribute("href")).toBe(href);
    }
    const film = JSON.parse(fs.readFileSync(path.join(ROOT, "film/livewell-welcome-2/script.json"), "utf8"));
    const need = film.chapters.find((c: { id: string }) => c.id === "need").lines as string[];
    expect(HOME_LINE).toBe(`${need[0]} ${need[1]}`);
    expect(need[3]).toBe(HOME_HEADLINE);
    expect(document.querySelector(".home-hero img")).toBeNull();
    expect(document.querySelector(".home-film")).not.toBeNull();
    expect(screen.getByRole("region", { name: "The latest essay." })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Welcome, when you want it." })).toBeTruthy();
    expect(document.querySelector('footer a[href="/help"]')).not.toBeNull();
  });

  it("mirrors the hero strings in the prerendered HTML", () => {
    const src = fs.readFileSync(path.join(ROOT, "scripts/prerender-heads.mjs"), "utf8");
    for (const name of ["HOME_ORIENT_TITLE", "HOME_ORIENT_LINE"]) {
      expect(src, name).toContain(`positioningString("${name}")`);
    }
    for (const cls of ["home-hero", "home-orient", "home-hero__title", "home-hero__line", "home-find", "home-find__input", "home-paths", "home-tonight--slot"]) {
      expect(src, cls).toContain(cls);
    }
    const hero = src.slice(src.indexOf("function homeHeroHtml"), src.indexOf("function homeFilmHtml"));
    expect(hero).not.toContain("<img");
    const tpl = hero.slice(hero.indexOf('<section class="home-hero">'), hero.indexOf("</section>"));
    const at = ['class="home-hero__title"', 'class="home-hero__line"', 'class="home-orient__actions"', 'class="home-paths"', 'class="home-find"', "home-tonight--slot"].map((m) => tpl.indexOf(m));
    expect(at.every((i) => i > -1), at.join()).toBe(true);
    expect(at).toEqual([...at].sort((a, b) => a - b));
  });
});

describe("the hubs", () => {
  it("/study is the Bible door: its page top, the shelf first, six rooms or fewer, then further in", () => {
    renderWithProviders(<Study />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Study the Bible");
    const h2s = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    // Between the rooms and "Go deeper": everything else in the door, from the catalogue (components/art/DoorInside).
    // The door's film comes first and holds its place from the first paint (components/NarratedFilmFrame.tsx), so its name is a heading at once.
    const film = (filmHeads as unknown as { films: Record<string, [string, number]> }).films[(filmPages as Record<string, string>)["/study"]]?.[0];
    expect(h2s).toEqual([...(film ? [film] : []), "Pick a book to open.", "Where to study.", "One step further in.", "Go deeper."]);
    // The rooms are picture cards, no more than six (PROJECT-PROMPT, the map).
    const rooms = document.querySelectorAll(".lw-rooms > li");
    expect(rooms.length).toBeGreaterThan(0);
    expect(rooms.length).toBeLessThanOrEqual(6);
    const hrefs = Array.from(document.querySelectorAll("main a[href^='/']")).map((a) => a.getAttribute("href")!);
    expect(hrefs.filter((h) => !isRoute(h))).toEqual([]);
    for (const h of ["/study/bible", "/study/bible/search", "/study/bible/story", "/study/bible/doctrines", "/study/bible/guides", "/theology/history", "/resources/creeds", "/resources/context", "/studyguides", "/tools", "/start"]) {
      expect(hrefs, h).toContain(h);
    }
    // "Everything in Bible" is complete: every room and every page inside a room, as the catalogue lists them.
    const bible = DOORS.find((d) => d.id === "bible")!;
    for (const r of bible.rooms) {
      expect(hrefs, r.href).toContain(r.href);
      for (const i of r.inside ?? []) expect(hrefs, i.href).toContain(i.href);
    }
  });

  it("/resources holds four short groups and reaches every tool through /tools", () => {
    vi.stubGlobal("fetch", offlineFetch());
    renderWithProviders(<Resources />);
    const h2s = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(h2s).toEqual(["Downloads and PDFs", "Tools", "Help in a hard season", "For families"]);
    const hrefs = Array.from(document.querySelectorAll("main a[href^='/']")).map((a) => a.getAttribute("href")!);
    expect(hrefs.filter((h) => !isRoute(h))).toEqual([]);
    for (const h of ["/downloads", "/resources/hard-issues-series", "/tools", "/help", "/family"]) {
      expect(hrefs, h).toContain(h);
    }
  });
});
