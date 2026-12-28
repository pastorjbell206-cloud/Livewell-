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
import { SHELF_ITEMS } from "@/lib/shelfItems";
import { DISCIPLINES } from "@/pages/preview/disciplines";
import filmHeads from "@/data/narrated-film-heads.json";
import filmPages from "@/data/narrated-film-pages.json";
import { ACADEMY_PROGRAMS, ACADEMY_ROOMS, MENU_DOORS, menuDoorForPath, MENU_FEATURE, type MenuId } from "@/components/nav/menu";
import { picturedRooms } from "@/components/nav/navPictures";
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { act, fireEvent, screen, within } from "@testing-library/react";

import { renderWithProviders, offlineFetch } from "@/test/harness";
import { HELP_LINK, LIBRARY_LINK, SEARCH_SHORTCUTS, SITE_NAV_GROUPS, headerLinks, soleHeaderLink } from "./siteNav";
import { DOORS, EVERYTHING_ENTRY, START_LINK, nameForHref } from "./siteCatalog";
import { GIVING, supportRooms } from "./giving";
import { BOOK_SHELF, isShelfBookHref } from "./bookShelf";
import { START_WITH, SHELF_ESSAYS, isPublicEssay } from "./shelf";
import { HOME_HEADLINE, HOME_LINE, HOME_LINKED_HREF, HOME_LINKED_WORD } from "./positioning";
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
const MENU_NAMES = ["Explore", "Academy", "Bible Tools", "Families", "Churches", "Essays and books"];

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
  it("renders the six doors James chose, then Find Help, search and Subscribe", () => {
    renderWithProviders(<MinimalNav />);
    expect(MENU_DOORS.map((d) => d.name)).toEqual(MENU_NAMES);
    expect(screen.getAllByRole("link", { name: "Find Help" })[0].getAttribute("href")).toBe("/help");
    expect(screen.getAllByRole("button", { name: /search/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: "Subscribe" })[0].getAttribute("href")).toBe("/subscribe");
    for (const name of MENU_NAMES) {
      expect(screen.getByRole("button", { name: new RegExp(`^${name}$`) }).getAttribute("aria-expanded"), name).toBe("false");
    }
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

  it("opens each door's panel on its one large picture, then its other rooms, each with its own drawing, then Everything in the door and Start here", () => {
    renderWithProviders(<MinimalNav />);
    for (const door of MENU_DOORS) {
      const button = screen.getByRole("button", { name: new RegExp(`^${door.name}$`) });
      fireEvent.click(button);
      expect(button.getAttribute("aria-expanded")).toBe("true");
      const panel = document.getElementById(`sn-panel-${door.id}`)!;
      const shown = within(panel).getAllByRole("link").map((a) => a.getAttribute("href"));
      const feature = MENU_FEATURE[door.id as unknown as MenuId];
      const rooms = door.rooms.filter((r) => r.href !== feature.href);
      expect(shown, door.name).toEqual([feature.href, ...rooms.map((r) => r.href), door.page.href, START_LINK.href]);
      expect(panel.querySelector(".sn-feature")!.textContent).toContain(feature.action);
      expect(panel.querySelectorAll(".sn-way__art"), door.name).toHaveLength(rooms.length);
      // No drawing twice in one menu, the large one included.
      const plates = [feature.plate, ...picturedRooms(door).map((r) => r.plate)];
      expect(new Set(plates).size, `${door.name}: ${plates.join(", ")}`).toBe(plates.length);
      for (const r of rooms) {
        const a = within(panel).getByRole("link", { name: new RegExp(`^${r.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`) });
        expect(a.textContent).toContain(r.line);
      }
      fireEvent.click(button);
      expect(document.getElementById(`sn-panel-${door.id}`)).toBeNull();
    }
  });

  it("keeps a door's panel open when a mouse hovers and then clicks it", () => {
    renderWithProviders(<MinimalNav />);
    const pub = screen.getByRole("button", { name: /^Essays and books$/ });
    fireEvent.mouseEnter(pub.parentElement!);
    expect(document.getElementById("sn-panel-publishing")).not.toBeNull();
    fireEvent.click(pub);
    expect(document.getElementById("sn-panel-publishing")).not.toBeNull();
    fireEvent.click(pub);
    expect(document.getElementById("sn-panel-publishing")).toBeNull();
  });

  it("works by keyboard: arrows between doors, Down into a panel, Up and Down inside, Escape back", () => {
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(0);
      return 0;
    });
    renderWithProviders(<MinimalNav />);
    const explore = screen.getByRole("button", { name: /^Explore$/ });
    explore.focus();
    fireEvent.keyDown(explore, { key: "ArrowRight" });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /^Academy$/ }));
    fireEvent.keyDown(document.activeElement!, { key: "ArrowLeft" });
    fireEvent.keyDown(document.activeElement!, { key: "ArrowLeft" });
    // Left from Explore wraps to the last door.
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /^Essays and books$/ }));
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

  it("marks the door that holds the page in view", () => {
    const cases = [
      ["/books/why-believe", "Essays and books"],
      ["/writing", "Essays and books"],
      ["/family/tonight", "Families"],
      ["/resources/creeds", "Explore"],
      ["/explore/history", "Explore"],
      ["/answers", "Explore"],
      ["/tracks/mark", "Academy"],
      ["/study/bible/john/3", "Bible Tools"],
      ["/tools", "Bible Tools"],
      ["/studyguides", "Churches"],
      ["/plans", "Churches"],
      ["/help", ""],
    ] as const;
    for (const [where, door] of cases) {
      expect(menuDoorForPath(where) ? MENU_DOORS.find((d) => (d.id as string) === menuDoorForPath(where))?.name : "", where).toBe(door);
      window.history.pushState({}, "", where);
      const { unmount } = renderWithProviders(<MinimalNav />);
      for (const name of MENU_NAMES) {
        const current = screen.getByRole("button", { name: new RegExp(`^${name}$`) }).getAttribute("aria-current");
        expect(current, `${where}: ${name}`).toBe(name === door ? "true" : null);
      }
      unmount();
    }
  });
});

describe("the phone sheet", () => {
  it("leads with the six doors as picture rows, then Start here, Find Help, My Library, Everything and Subscribe", () => {
    renderWithProviders(<MinimalNav />);
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const sheet = document.getElementById("mobile-nav-panel")!;
    const links = within(sheet).getAllByRole("link");
    expect(links[0].getAttribute("href")).toBe("/start");
    expect(sheet.querySelectorAll(".sn-sheet-door__art")).toHaveLength(6);
    const doorNames = Array.from(sheet.querySelectorAll(".sn-sheet-door")).map((el) => el.textContent);
    expect(doorNames).toEqual([...MENU_NAMES]);
    // Explore still opens on the eight disciplines.
    fireEvent.click(within(sheet).getByRole("button", { name: "Explore" }));
    const inside = within(document.getElementById("sn-sheet-explore")!).getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(inside).toEqual(expect.arrayContaining(DISCIPLINES.map((d) => `/explore/${d.id}`)));
    for (const [name, href] of [["Find Help", "/help"], ["My Library", "/my-library"], [EVERYTHING_ENTRY.name, "/explore"], ["Subscribe", "/subscribe"]]) {
      expect(within(sheet).getAllByRole("link", { name }).some((a) => a.getAttribute("href") === href), name).toBe(true);
    }
  });

  it("opens a door to its rooms in pictures with the whole row, and a tap on the next door does not first fold the open one", () => {
    renderWithProviders(<MinimalNav />);
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const sheet = document.getElementById("mobile-nav-panel")!;
    fireEvent.click(within(sheet).getByRole("button", { name: "Churches" }));
    expect(within(sheet).getByRole("link", { name: "See the study guides" }).getAttribute("href")).toBe("/studyguides");
    expect(sheet.querySelectorAll(".sn-sheet-room__art").length).toBeGreaterThan(0);
    const families = within(sheet).getByRole("button", { name: "Families" });
    fireEvent.mouseDown(families);
    expect(within(sheet).getByRole("link", { name: "See the study guides" })).toBeTruthy();
    fireEvent.click(families);
    expect(within(sheet).getByRole("link", { name: "Open tonight's devotion" }).getAttribute("href")).toBe("/family/tonight");
    expect(within(sheet).queryByRole("link", { name: "See the study guides" })).toBeNull();
  });
});

describe("the footer", () => {
  it("shows the seven doors with each door's page and rooms, then My Library, Everything and the legal line", () => {
    renderWithProviders(<Footer />);
    const footer = screen.getByRole("contentinfo");
    for (const door of DOORS) {
      expect(within(footer).getByRole("heading", { name: door.name })).toBeTruthy();
      for (const e of [door.page, ...door.rooms]) {
        const found = within(footer).getAllByRole("link", { name: e.name });
        expect(found.some((a) => a.getAttribute("href") === e.href), e.name).toBe(true);
      }
    }
    for (const [name, href] of [["Find Help", "/help"], ["My Library", "/my-library"], ["Everything on LiveWell", "/explore"], ["Downloads", "/downloads"], ["Privacy", "/privacy"], ["Terms", "/terms"], ["Accessibility", "/accessibility"]]) {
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
      if (book) expect(isShelfBookHref(book.href) || SHELF_ITEMS.some((i) => i.page === book.href), e.slug).toBe(true);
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
  it("says James's headline beside Plate I, with no photograph, opens the doors, and leads the desk with a shelf essay", () => {
    vi.stubGlobal("fetch", offlineFetch());
    renderWithProviders(<Home />);
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1.textContent?.replace(/\u00A0/g, " ")).toBe(HOME_HEADLINE);
    // "believe" in the headline opens the page that explains it: what Christians believe.
    expect(within(h1).getByRole("link", { name: HOME_LINKED_WORD }).getAttribute("href")).toBe(HOME_LINKED_HREF);
    expect(isRoute(HOME_LINKED_HREF)).toBe(true);
    // The need, in the welcome film's own opening words (James approved the film on 2026-12-01),
    // stands before the headline: need first, then the three steps.
    const film = JSON.parse(fs.readFileSync(path.join(ROOT, "film/livewell-welcome-2/script.json"), "utf8"));
    const need = film.chapters.find((c: { id: string }) => c.id === "need").lines as string[];
    expect(HOME_LINE).toBe(`${need[0]} ${need[1]}`);
    expect(document.querySelector(".home-hero__line")?.textContent).toBe(HOME_LINE);
    expect(!!(document.querySelector(".home-hero__line")!.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    // The headline is the film's three steps, word for word.
    expect(need[3]).toBe(HOME_HEADLINE);
    // The hero's picture is the drawn plate, never a photograph; the film's card is type.
    // No photograph: the only pictures are the steps' film stills, loaded when near (redesign, 2026-12-07).
    expect(document.querySelector(".home-hero img:not(.hero-step__art img)")).toBeNull();
    expect(document.querySelector(".home-hero svg.lw-plate")).not.toBeNull();
    // The welcome film first (James, 2026-12-07), then the sentence, the headline and Find, then the steps.
    const follows = (a: string, b: string) => !!(document.querySelector(a)!.compareDocumentPosition(document.querySelector(b)!) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(Array.from(document.querySelector(".home-hero__inner")!.children).map((c) => c.className)).toEqual(["home-hero__side", "home-hero__words", "home-hero__more"]);
    expect(follows(".home-hero__line", ".home-find")).toBe(true);
    expect(follows(".home-film", ".home-hero__line")).toBe(true);
    expect(follows(".home-find", ".hero-steps")).toBe(true);
    // Three steps under the headline, in the headline's own words, each a room of the catalogue by its own name.
    const steps = Array.from(document.querySelectorAll(".hero-steps a"));
    expect(steps.map((a) => `${a.querySelector(".hero-step__t")?.textContent}.`).join(" ")).toBe(HOME_HEADLINE);
    for (const a of steps) {
      const href = a.getAttribute("href") ?? "";
      expect(isRoute(href), href).toBe(true);
      expect(a.querySelector(".hero-step__r")?.textContent).toBe(nameForHref(href));
    }

    // Five sections (redesign Round 2, 2026-12-09): the doors, the desk and Find James moved to their own pages.
    expect(screen.queryByRole("region", { name: "Where to begin." })).toBeNull();
    expect(screen.getByRole("region", { name: "Five levels, one road." })).toBeTruthy();
    // Find Help stays one tap away in the header on every page.
    expect(document.querySelector('header a[href="/help"]')).not.toBeNull();
  });

  it("mirrors the hero strings in the prerendered HTML", () => {
    const src = fs.readFileSync(path.join(ROOT, "scripts/prerender-heads.mjs"), "utf8");
    for (const name of ["HOME_HEADLINE", "HOME_LINE", "HOME_LINKED_WORD", "HOME_LINKED_HREF"]) {
      expect(src, name).toContain(`positioningString("${name}")`);
    }
    expect(src).toContain('class="lw-frame-fig home-hero__art"');
    for (const cls of ["home-hero", "home-hero__title", "home-hero__line", "home-find", "home-find__input", "lw-frame__in"]) {
      expect(src, cls).toContain(`class="${cls}"`);
    }
    // No photograph of James on the front page, in either copy.
    const hero = src.slice(src.indexOf("function homeHeroHtml"), src.indexOf("function writeRoute")).replace(/<span class="hero-step__art" aria-hidden="true"><img [^>]*loading="lazy"[^>]*><\/span>/g, "");
    expect(hero).not.toContain("<img");
    // The welcome film's card and the three steps, in the classes HomeIntro and HomeSteps draw.
    for (const cls of ["home-film", "home-film__play", "home-film__card", "home-film__title", "home-film__pill", "home-film__note", "hero-steps", "hero-step"]) {
      expect(hero, cls).toContain(`class="${cls}"`);
    }
    // ...in Home's order: the side (film, Plate I) first (James, 2026-12-07), the words (the need, the headline, Find), then the steps and the rest.
    const tpl = hero.slice(hero.indexOf('<section class="home-hero">'), hero.indexOf("</section>"));
    const at = ['class="home-hero__side"', "homeFilmHtml(esc)", 'home-hero__art"', 'class="home-hero__words"', 'class="home-hero__line"', 'class="home-hero__title"', 'class="home-find"', 'class="home-hero__more"', "homeStepsHtml(esc)", "home-tonight--slot"].map((m) => tpl.indexOf(m));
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
