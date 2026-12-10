import { beforeEach, describe, expect, it } from "vitest";
import { myCounts, myPath } from "./myPath";
import { NO_PROGRESS, roadById, type RoadProgress } from "./startRoads";
import { NO_TRACKS, type TracksProgress } from "./tracks";

const track = (slug: string, total: number, done: number[]): TracksProgress => ({
  v: 1,
  tracks: { [slug]: { title: `Track ${slug}`, total, done, notes: {}, at: "2026-12-09T12:00:00.000Z" } },
});

describe("your path", () => {
  beforeEach(() => window.localStorage.clear());

  it("is nothing when no road is picked and no track started", () => {
    expect(myPath(NO_PROGRESS, NO_TRACKS)).toBeNull();
  });

  it("counts the sessions of the track a picked road has become, and opens the next one", () => {
    const r = roadById("skeptical");
    expect(r?.track).toBeTruthy();
    const { slug, sessions } = r!.track!;
    const road: RoadProgress = { v: 1, road: "skeptical", done: {} };
    const fresh = myPath(road, NO_TRACKS)!;
    expect(fresh).toMatchObject({ title: r!.title, done: 0, total: sessions, unit: "session" });
    expect(fresh.next).toEqual({ href: `/tracks/${slug}/1`, label: "Start session 1" });
    const going = myPath(road, track(slug, sessions, [1, 2]))!;
    expect(going.done).toBe(2);
    expect(going.next).toEqual({ href: `/tracks/${slug}/3`, label: "Continue at session 3" });
    const all = Array.from({ length: sessions }, (_, i) => i + 1);
    expect(myPath(road, track(slug, sessions, all))!.next).toBeNull();
  });

  it("falls back to the track most recently touched when no road is picked", () => {
    const p = myPath(NO_PROGRESS, track("mark", 8, [1]))!;
    expect(p).toMatchObject({ title: "Track mark", done: 1, total: 8, href: "/tracks/mark" });
    expect(p.next?.href).toBe("/tracks/mark/2");
  });
});

describe("what you have finished", () => {
  beforeEach(() => window.localStorage.clear());

  it("adds up sessions, finished tracks and ticked steps, and never invents any", () => {
    expect(myCounts(NO_PROGRESS, NO_TRACKS)).toEqual({ sessions: 0, tracksFinished: 0, steps: 0, essays: 0, chapters: 0, verses: 0 });
    const tracks: TracksProgress = { v: 1, tracks: { ...track("a", 2, [1, 2]).tracks, ...track("b", 5, [1]).tracks } };
    const road: RoadProgress = { v: 1, road: "new", done: { new: ["/x", "/y"] } };
    expect(myCounts(road, tracks)).toMatchObject({ sessions: 3, tracksFinished: 1, steps: 2 });
  });

  it("counts chapters marked read and verses being learned, from their own keys", () => {
    window.localStorage.setItem("livewell-progress-bible", JSON.stringify(["john/1", "john/3", "john/3"]));
    window.localStorage.setItem("livewell-progress-scripture-memory-v2", JSON.stringify({ v: 2, verses: { "JHN 3:16": {}, "PSA 23:1": {} }, at: null }));
    expect(myCounts(NO_PROGRESS, NO_TRACKS)).toMatchObject({ chapters: 2, verses: 2 });
  });
});
