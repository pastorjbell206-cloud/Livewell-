/**
 * The timeline of injustice (/justice/timeline) opens one era at a time: the
 * first era is open, each row says how many events it holds, a filter opens
 * every era it finds something in, and a #hash naming an event opens its era.
 * Every event and every sentence of it is still on the page once its row is open.
 */
import { describe, it, expect, vi, afterEach } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import fs from "node:fs";
import path from "node:path";

import { renderWithProviders } from "@/test/harness";
import { openEveryRow } from "../bible-explore/open-rows";
import PropheticTimeline, { TimelineEras, eraId, slugOf } from "./PropheticTimeline";

type Ev = { year: string; sortYear: number; era: string; title: string; category: string; summary: string; scale: string; theReckoning: string };
const PUBLIC = path.resolve(__dirname, "../../../public");
const DATA: { intro: string; events: Ev[]; closing: string } = JSON.parse(fs.readFileSync(path.join(PUBLIC, "justice/timeline.json"), "utf8"));
const SORTED = [...DATA.events].sort((a, b) => a.sortYear - b.sortYear);
const ERAS = Array.from(new Set(SORTED.map((e) => e.era)));
const rows = () => Array.from(document.querySelectorAll<HTMLButtonElement>(".bx-fold__h button"));
const shown = () => SORTED.filter((e) => document.getElementById(slugOf(e.title)));

afterEach(() => vi.unstubAllGlobals());

describe("the timeline of injustice, by era", () => {
  it("gives every event its own address", () => {
    expect(new Set(SORTED.map((e) => slugOf(e.title))).size).toBe(SORTED.length);
  });

  it("opens the first era only, and each row names its era and how many events it holds", () => {
    renderWithProviders(<TimelineEras events={SORTED} />);
    expect(rows().map((b) => b.getAttribute("aria-expanded"))).toEqual(ERAS.map((_, i) => String(i === 0)));
    ERAS.forEach((era, i) => {
      const n = SORTED.filter((e) => e.era === era).length;
      expect(rows()[i].textContent).toBe(`${era}${n} ${n === 1 ? "event" : "events"}`);
    });
    expect(shown().map((e) => e.title)).toEqual(SORTED.filter((e) => e.era === ERAS[0]).map((e) => e.title));
  });

  it("keeps every event, in order of years, and every sentence of it, once the rows are open", () => {
    renderWithProviders(<TimelineEras events={SORTED} />);
    openEveryRow();
    expect(shown()).toHaveLength(SORTED.length);
    for (const e of SORTED) {
      const card = document.getElementById(slugOf(e.title))!;
      for (const words of [e.title, e.year, e.summary, e.theReckoning, e.scale].filter(Boolean)) expect(card.textContent, e.title).toContain(words);
    }
    // Within each era, the years run in order.
    for (const era of ERAS) {
      const inside = Array.from(document.getElementById(`${eraId(era)}-in`)!.querySelectorAll("[id]"), (el) => el.id);
      expect(inside).toEqual(SORTED.filter((e) => e.era === era).map((e) => slugOf(e.title)));
    }
  });

  it("opens the era a #hash names an event in, and lands on it", async () => {
    const far = SORTED.find((e) => e.era !== ERAS[0] && e.era !== ERAS[1])!;
    window.history.replaceState(null, "", `#${slugOf(far.title)}`);
    try {
      renderWithProviders(<TimelineEras events={SORTED} />);
      await waitFor(() => expect(document.getElementById(slugOf(far.title))).toBeTruthy());
      expect(document.getElementById(eraId(far.era))!.querySelector("button")!.getAttribute("aria-expanded")).toBe("true");
    } finally {
      window.history.replaceState(null, "", window.location.pathname);
    }
  });
});

describe("/justice/timeline", () => {
  it("keeps James's two paragraphs and the 44px filters, and a filter opens every era it finds something in", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(DATA), { status: 200, headers: { "Content-Type": "application/json" } })));
    renderWithProviders(<PropheticTimeline />);
    await waitFor(() => expect(rows().length).toBe(ERAS.length));
    for (const p of DATA.intro.split("\n\n")) expect(screen.getByText(p)).toBeTruthy();
    const all = screen.getByRole("button", { name: `All · ${DATA.events.length}` });
    expect(all.style.minHeight).toBe("44px");
    const church = screen.getByRole("button", { name: /^In the Name of Christ · / });
    expect(church.style.minHeight).toBe("44px");
    fireEvent.click(church);
    const mine = SORTED.filter((e) => e.category === "church");
    const eras = Array.from(new Set(mine.map((e) => e.era)));
    expect(rows()).toHaveLength(eras.length);
    for (const b of rows()) expect(b.getAttribute("aria-expanded")).toBe("true");
    expect(shown()).toEqual(mine);
    fireEvent.click(all);
    expect(rows()).toHaveLength(ERAS.length);
    expect(rows().filter((b) => b.getAttribute("aria-expanded") === "true")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Christians who fought injustice →" }).getAttribute("href")).toBe("/justice/witnesses");
  });
});
