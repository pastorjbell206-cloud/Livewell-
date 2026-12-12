/**
 * /study/bible/guides/whole-story-2027 (U28): the page opens on the right day
 * (the address, the reader's place, today in 2027, or day 1), lists the day's
 * chapters as doors into the Study Bible, marks a day read on this device,
 * and says where the reader is, never how far behind. Rendered from the
 * committed plan, with the clock set.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { screen, fireEvent, within } from "@testing-library/react";
import { Route, Switch } from "wouter";
import fs from "node:fs";
import path from "node:path";

import { renderWithProviders, offlineFetch } from "@/test/harness";
import { PLAN_PATH, PLAN_PROGRESS_KEY, type StoryPlan } from "@/lib/storyPlan";
import StudyBibleYear from "./StudyBibleYear";
import { BIBLE_YEAR_PLAN_PDF } from "@/components/BibleYearSignup";

const PUBLIC = path.resolve(__dirname, "../../public");
const FILE = "bible/guides/whole-story-2027.json";
const PLAN: StoryPlan = JSON.parse(fs.readFileSync(path.join(PUBLIC, FILE), "utf8"));

function serve(online = true) {
  const base = offlineFetch();
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (online && url === `/${FILE}`) return new Response(fs.readFileSync(path.join(PUBLIC, FILE), "utf8"), { status: 200, headers: { "Content-Type": "application/json" } });
      return base(input, init);
    }),
  );
}

function at(when: Date) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(when);
}

function renderAt(url: string) {
  window.history.pushState({}, "", url);
  return renderWithProviders(
    <Switch>
      <Route path={PLAN_PATH} component={StudyBibleYear} />
    </Switch>,
  );
}

const dayCard = async (label: string) => (await screen.findByRole("heading", { level: 2, name: label })).closest<HTMLElement>(".sy-day")!;

beforeEach(() => window.localStorage.clear());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  window.history.pushState({}, "", "/");
});

describe("Read the whole story in 2027", () => {
  // First, before any test fills the plan's in-memory cache (lib/storyPlan keeps a loaded plan for the session).
  it("says so, with a retry, when the plan cannot load", async () => {
    serve(false);
    renderAt(PLAN_PATH);
    expect(await screen.findByRole("button", { name: /try again/i })).toBeInTheDocument();
    // The offer is the page, so the one email field is here even when the days cannot load.
    const signup = screen.getByRole("region", { name: "Print the plan. Read it your own way." });
    const title = screen.getByRole("heading", { level: 1, name: "Read the Bible in a year: the 2027 plan" });
    expect(title.compareDocumentPosition(signup) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getAllByRole("textbox", { name: "Email address" })).toHaveLength(1);
    expect(screen.queryByText("Essays by email (Substack)")).toBeNull();
  });

  it("before 2027, opens on day 1 with its chapters as doors into the Study Bible", async () => {
    at(new Date(2026, 9, 27, 9));
    serve();
    renderAt(PLAN_PATH);
    const card = await dayCard(PLAN.days[0].label);
    expect(card.querySelector(".sy-day__when")?.textContent).toBe("Day 1 of 365 · Friday, January 1");
    const signup = screen.getByRole("region", { name: "Print the plan. Read it your own way." });
    const lede = screen.getByText("Every chapter of the Bible in a year, in the order the story happened. Ten to fifteen minutes a day.");
    expect(lede.compareDocumentPosition(signup) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(signup.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getAllByRole("textbox", { name: "Email address" })).toHaveLength(1);
    expect((signup.querySelector("form.ss-form") as HTMLFormElement).getAttribute("action")).toBe(
      "https://jamesbell333289.substack.com/api/v1/free?nojs=true",
    );
    expect(signup.querySelector("a")).toHaveAttribute("href", BIBLE_YEAR_PLAN_PDF);
    expect(document.title).toContain("Read the Bible in a Year: The 2027 Plan");
    expect(document.querySelector('meta[name="description"]')?.getAttribute("content")).toBe(
      "A daily Bible reading plan for 2027: all 1,189 chapters in a year, in the order the story happened, with your place kept on this device.",
    );
    expect(within(card).getByRole("link", { name: /^Genesis 1/ })).toHaveAttribute("href", "/study/bible/genesis/1?path=story");
    expect(within(card).getByRole("link", { name: "Creation" })).toHaveAttribute("href", "/study/bible/story/creation");
    expect(within(card).getByRole("link", { name: PLAN.guides.find((g) => g.slug === "genesis-one-in-its-world")!.title })).toHaveAttribute("href", "/resources/context/genesis-one-in-its-world");
    expect(within(card).getByText(/The plan begins Friday, January 1, 2027/)).toBeInTheDocument();
    // The reminder starts on January 1 and runs the year.
    fireEvent.click(within(card).getByRole("button", { name: /Remind me/ }));
    expect(within(card).getByText(/every day of 2027, starting January 1/)).toBeInTheDocument();
  });

  it("marks a day read on this device and moves the reader's place", async () => {
    at(new Date(2026, 9, 27, 9));
    serve();
    renderAt(PLAN_PATH);
    const card = await dayCard(PLAN.days[0].label);
    fireEvent.click(within(card).getByRole("button", { name: "Mark day 1 read" }));
    expect(JSON.parse(window.localStorage.getItem(PLAN_PROGRESS_KEY)!)).toEqual([1]);
    expect(within(card).getByRole("button", { name: "Day 1 read" })).toBeInTheDocument();
    expect(within(card).getByText("Your place on this device:", { exact: false })).toBeInTheDocument();
    expect(within(card).getByRole("button", { name: "day 2" })).toBeInTheDocument();
    // The year list shows the same day checked.
    expect(screen.getByRole("button", { name: "Day 1 read", pressed: true })).toBeInTheDocument();
  });

  it("opens the day in the address, and moves between days", async () => {
    at(new Date(2026, 9, 27, 9));
    serve();
    renderAt(`${PLAN_PATH}?day=40`);
    const card = await dayCard(PLAN.days[39].label);
    expect(card.querySelector(".sy-day__when")?.textContent).toBe("Day 40 of 365 · Tuesday, February 9");
    fireEvent.click(within(card).getByRole("button", { name: "Day 41" }));
    expect(await screen.findByRole("heading", { level: 2, name: PLAN.days[40].label })).toBeInTheDocument();
    expect(window.location.search).toBe("?day=41");
  });

  it("lists the year by month, rendering only the months that are open, and opens a day picked there", async () => {
    at(new Date(2026, 9, 27, 9));
    serve();
    renderAt(PLAN_PATH);
    await dayCard(PLAN.days[0].label);
    const year = screen.getByRole("region", { name: "The year, day by day" });
    expect(within(year).getAllByRole("listitem")).toHaveLength(31); // January only
    expect(within(year).queryByRole("button", { name: /^Day 45 ·/ })).toBeNull();
    const february = within(year).getByText("February").closest("details")!;
    february.open = true;
    fireEvent(february, new Event("toggle"));
    fireEvent.click(await within(year).findByRole("button", { name: /^Day 45 ·/ }));
    expect(await screen.findByRole("heading", { level: 2, name: PLAN.days[44].label })).toBeInTheDocument();
    expect(window.location.search).toBe("?day=45");
  });

  it("in 2027, opens on the reader's place and offers today's day beside it, never a count behind", async () => {
    at(new Date(2027, 1, 9, 7)); // Tuesday, February 9, 2027: day 40
    window.localStorage.setItem(PLAN_PROGRESS_KEY, JSON.stringify([1, 2]));
    serve();
    renderAt(PLAN_PATH);
    const card = await dayCard(PLAN.days[2].label);
    expect(card.querySelector(".sy-day__when")?.textContent).toBe("Day 3 of 365 · Sunday, January 3");
    expect(within(card).getByText("Today by the calendar:", { exact: false })).toBeInTheDocument();
    expect(within(card).getByRole("button", { name: "day 40" })).toBeInTheDocument();
    expect(card.textContent).not.toMatch(/behind|streak|%/i);
    fireEvent.click(within(card).getByRole("button", { name: /Remind me/ }));
    expect(within(card).getByText(/every day through December 31/)).toBeInTheDocument();
  });

  it("in 2027 with nothing read yet, opens on today's day", async () => {
    at(new Date(2027, 1, 9, 7));
    serve();
    renderAt(PLAN_PATH);
    expect(await dayCard(PLAN.days[39].label)).toBeInTheDocument();
  });

  it("keeps the place of a reader who joined late after the furthest day read, not at day 1", async () => {
    at(new Date(2027, 1, 12, 7)); // day 43
    window.localStorage.setItem(PLAN_PROGRESS_KEY, JSON.stringify([40, 41, 42]));
    serve();
    renderAt(PLAN_PATH);
    const card = await dayCard(PLAN.days[42].label);
    expect(card.querySelector(".sy-day__when")?.textContent).toBe("Day 43 of 365 · Friday, February 12");
    expect(within(card).queryByText("Your place on this device:", { exact: false })).toBeNull();
    expect(card.textContent).not.toMatch(/day 1\b/);
  });

  it("lets the reader close the month the day sits in", async () => {
    at(new Date(2026, 9, 27, 9));
    serve();
    renderAt(PLAN_PATH);
    await dayCard(PLAN.days[0].label);
    const year = screen.getByRole("region", { name: "The year, day by day" });
    const january = within(year).getByText("January").closest("details")!;
    expect(within(year).getAllByRole("listitem")).toHaveLength(31);
    january.open = false;
    fireEvent(january, new Event("toggle"));
    expect(within(year).queryAllByRole("listitem")).toHaveLength(0);
    expect(january.open).toBe(false);
  });

  it("names a single psalm as the day's label does", async () => {
    const n = PLAN.days.findIndex((d) => d.read.some(([slug, a, b]) => slug === "psalms" && a === 51 && b === 51)) + 1;
    at(new Date(2026, 9, 27, 9));
    serve();
    renderAt(`${PLAN_PATH}?day=${n}`);
    const card = await dayCard(PLAN.days[n - 1].label);
    expect(within(card).getByRole("link", { name: /^Psalm 51/ })).toHaveAttribute("href", "/study/bible/psalms/51?path=story");
  });

});
