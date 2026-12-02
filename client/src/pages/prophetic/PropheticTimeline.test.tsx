/**
 * /justice/timeline: the data's own eras as rows that open in place. Every
 * event is still on the page once its era is open; a filter opens every era
 * it finds something in; "#<an event's id>" opens the era that holds it.
 */
import { describe, it, expect, vi, afterEach } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import fs from "node:fs";
import path from "node:path";

import { renderWithProviders } from "@/test/harness";
import { openEveryRow } from "@/pages/bible-explore/open-rows";
import PropheticTimeline, { byEra, eraId, eventId } from "./PropheticTimeline";

type Ev = { title: string; era: string; sortYear: number; category: string; summary: string; theReckoning: string };
const DATA: { events: Ev[]; closing: string } = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, "../../../../client/public/justice/timeline.json"), "utf8"),
);
const ROWS = byEra(DATA.events);
const rowButtons = () => Array.from(document.querySelectorAll<HTMLButtonElement>(".bx-fold__h button"));
const cards = () => document.querySelectorAll('[id^="event-"]').length;

async function arrive() {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(DATA), { status: 200, headers: { "content-type": "application/json" } })));
  renderWithProviders(<PropheticTimeline />);
  await waitFor(() => expect(rowButtons().length).toBe(ROWS.length));
}

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

describe("the timeline of injustice", () => {
  it("gives every event an address of its own and every era one row", () => {
    expect(new Set(DATA.events.map(eventId)).size).toBe(DATA.events.length);
    expect(ROWS.reduce((n, r) => n + r.events.length, 0)).toBe(DATA.events.length);
    expect(new Set(ROWS.map((r) => r.era)).size).toBe(ROWS.length);
    for (const r of ROWS) for (let i = 1; i < r.events.length; i++) expect(r.events[i].sortYear).toBeGreaterThanOrEqual(r.events[i - 1].sortYear);
  });

  it("opens the first era only, says how many events each row holds, and holds every event once all are open", async () => {
    await arrive();
    expect(rowButtons().map((b) => b.getAttribute("aria-expanded"))).toEqual(ROWS.map((_, i) => String(i === 0)));
    ROWS.forEach((r, i) => expect(rowButtons()[i].textContent).toBe(`${r.era}${r.events.length} ${r.events.length === 1 ? "event" : "events"}`));
    expect(cards()).toBe(ROWS[0].events.length);
    openEveryRow();
    expect(cards()).toBe(DATA.events.length);
    for (const e of DATA.events) {
      const card = document.getElementById(eventId(e))!;
      expect(card.textContent).toContain(e.summary);
      expect(card.textContent).toContain(e.theReckoning);
    }
    // The verdict and the two ways on are outside the rows.
    expect(screen.getByText("The verdict")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Christians who fought injustice/ }).getAttribute("href")).toBe("/justice/witnesses");
    expect(screen.getByRole("link", { name: "Church history →" }).getAttribute("href")).toBe("/theology/history");
  });

  it("opens every era a filter finds something in", async () => {
    await arrive();
    const church = DATA.events.filter((e) => e.category === "church");
    fireEvent.click(screen.getByRole("button", { name: new RegExp(`In the Name of Christ · ${church.length}`) }));
    expect(rowButtons().every((b) => b.getAttribute("aria-expanded") === "true")).toBe(true);
    expect(rowButtons().length).toBe(new Set(church.map((e) => e.era)).size);
    expect(cards()).toBe(church.length);
  });

  it("opens the era that holds the event an address names", async () => {
    const last = ROWS[ROWS.length - 1];
    const target = last.events[last.events.length - 1];
    window.history.replaceState(null, "", `/justice/timeline#${eventId(target)}`);
    await arrive();
    await waitFor(() => expect(document.getElementById(eventId(target))).toBeTruthy());
    expect(document.getElementById(eraId(last.era))!.querySelector("button")!.getAttribute("aria-expanded")).toBe("true");
  });
});
