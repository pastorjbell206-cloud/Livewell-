/**
 * Continue where you left off (lib/continueRow, lib/continueHint, the static
 * hero's slot script): read only from what this device already keeps, each
 * thing one tap from where it was left, nothing for a first visit, and the
 * shell and the app agreeing on when to hold the row's room.
 */
import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

import { continueItems, CONTINUE_MAX } from "./continueRow";
import { mightContinue, storedKeys, CONTINUE_TITLE } from "./continueHint";
import { FILMS, filmPageHref } from "./filmLibrary";
import { tonightOn, tonightTitle, tableHref } from "./familyTable";
// @ts-expect-error: a plain .mjs module with no types
import { continueKeys, continueSlotHtml, continueSlotScript } from "../../../scripts/lib/home-continue-slot.mjs";

const ROOT = path.resolve(__dirname, "../../..");
const TODAY = "2026-10-27";
const set = (k: string, v: unknown) => window.localStorage.setItem(k, JSON.stringify(v));

afterEach(() => window.localStorage.clear());

describe("continueItems", () => {
  it("is empty on a first visit", () => {
    expect(continueItems({ devotion: true, today: TODAY })).toEqual([]);
    expect(mightContinue(storedKeys())).toBe(false);
  });

  it("names the chapter, the film, the track and tonight's devotion, in that order, each where it was left", () => {
    const film = FILMS[0];
    set("livewell-bible-last", { slug: "john", chapter: 3, label: "John 3" });
    set("livewell-progress-films-v1", { [film.slug]: { t: 40, done: false, at: 1 } });
    set("livewell-progress-tracks-v1", { v: 1, tracks: { "new-to-this": { title: "New to faith, or coming back", total: 12, done: [1], notes: {}, at: "2026-10-26T20:00:00.000Z" } } });
    set("livewell-progress-family-v1", { v: 1, start: "2026-10-01", band: "together", done: [] });
    const tonight = tonightOn(TODAY)!;
    expect(continueItems({ devotion: true, today: TODAY })).toEqual([
      { kind: "Bible", title: "John 3", href: "/study/bible/john/3" },
      { kind: "Film", title: film.title, href: filmPageHref(film) },
      { kind: "Session 2 of 12", title: "New to faith, or coming back", href: "/tracks/new-to-this/2" },
      { kind: "Tonight at the table", title: tonightTitle(tonight), href: tableHref(tonight.id) },
    ]);
    // Home leaves tonight's devotion to its own line.
    expect(continueItems({ devotion: false, today: TODAY }).map((i) => i.kind)).toEqual(["Bible", "Film", "Session 2 of 12"]);
    expect(CONTINUE_MAX).toBe(4);
  });

  it("leaves out a film already finished or barely begun, a finished track, and a devotion done this week or never begun", () => {
    const [a, b] = FILMS;
    set("livewell-progress-films-v1", { [a.slug]: { t: 0, done: true, at: 2 }, [b.slug]: { t: 2, done: false, at: 3 } });
    set("livewell-progress-tracks-v1", { v: 1, tracks: { x: { title: "X", total: 2, done: [1, 2], notes: {}, at: "2026-10-26T20:00:00.000Z" } } });
    set("livewell-progress-family-v1", { v: 1, start: null, band: "together", done: [] });
    expect(continueItems({ devotion: true, today: TODAY })).toEqual([]);
    set("livewell-progress-family-v1", { v: 1, start: "2026-10-01", band: "together", done: [{ id: tonightOn(TODAY)!.id, date: "2026-10-25" }] });
    expect(continueItems({ devotion: true, today: TODAY })).toEqual([]);
  });

  it("skips a value it cannot read, never throwing", () => {
    window.localStorage.setItem("livewell-bible-last", "{not json");
    window.localStorage.setItem("livewell-progress-films-v1", "[1,2]");
    expect(continueItems({ devotion: true, today: TODAY })).toEqual([]);
  });
});

describe("the hint and the static hero's slot", () => {
  it("hold the row's room only for a key that can have something to continue on Home", () => {
    expect(mightContinue(["livewell-theme-v1", "livewell-progress-family-v1"])).toBe(false);
    expect(mightContinue(["livewell-bible-last"])).toBe(true);
    expect(mightContinue(["lw-plan-grief"])).toBe(true);
    // Every key the row reads for Home is on the list.
    const src = fs.readFileSync(path.join(ROOT, "client/src/lib/continueRow.ts"), "utf8");
    for (const k of ["livewell-bible-last", "livewell-progress-films-v1", "livewell-progress-tracks-v1"]) {
      expect(src).toContain(k);
      expect(mightContinue([k])).toBe(true);
    }
  });

  it("runs from the head of /: shows the hidden slot only when the browser holds such a key", () => {
    const keys = continueKeys(ROOT);
    expect(keys.title).toBe(CONTINUE_TITLE);
    const esc = (s: string) => s;
    const script: string = continueSlotScript(keys);
    expect(script).not.toContain("</script");
    const hero = () => {
      document.body.innerHTML = '<div id="lw-shell"></div>';
      new Function(script)();
      document.getElementById("lw-shell")!.innerHTML = `<section class="home-hero"><div class="home-hero__words">${continueSlotHtml(keys, esc)}</div></section>`;
      return new Promise<HTMLElement>((r) => setTimeout(() => r(document.querySelector(".lw-continue--slot") as HTMLElement), 0));
    };
    return (async () => {
      expect((await hero()).hidden).toBe(true);
      window.localStorage.setItem("livewell-progress-tracks-v1", "{}");
      expect((await hero()).hidden).toBe(false);
      document.body.innerHTML = "";
    })();
  });

  it("is in the static hero, first in its words, and its script is in the head of /", () => {
    const prerender = fs.readFileSync(path.join(ROOT, "scripts/prerender-heads.mjs"), "utf8");
    expect(prerender).toMatch(/<div class="home-hero__words">\s*\$\{continueSlotHtml\(continueKeys\(REPO_ROOT\), esc\)\}/);
    expect(prerender).toContain("continueSlotScript(continueKeys(REPO_ROOT))");
  });
});
