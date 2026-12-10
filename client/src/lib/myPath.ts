/**
 * "Your path": the road a reader picked on /start (lib/startRoads), and how far
 * along it they are, read from what this device already keeps. A road that has
 * become a track counts the track's sessions (lib/tracks); a road without one
 * counts its ticked steps. With no road picked, the track most recently touched
 * stands in. Nothing new is stored.
 */
import { nextStep, readRoadProgress, roadById, type RoadProgress } from "./startRoads";
import { nextSession, readTracks, sessionHref, trackHref, trackToContinue, type TracksProgress } from "./tracks";
import { getReadEssays } from "./readProgress";
import { isArrayOf, readStoredJSON } from "./storage";

export interface MyPath {
  /** The road's own title ("If you're skeptical"), or the track's. */
  title: string;
  done: number;
  total: number;
  /** Where the next step opens, and what the button says. */
  next: { href: string; label: string } | null;
  /** Where the whole path is listed. */
  href: string;
  unit: "session" | "step";
}

export function myPath(road: RoadProgress = readRoadProgress(), tracks: TracksProgress = readTracks()): MyPath | null {
  const r = roadById(road.road);
  if (r?.track) {
    const { slug, sessions } = r.track;
    const entry = tracks.tracks[slug];
    const n = nextSession(entry, sessions);
    const done = Math.min(entry?.done.length ?? 0, sessions);
    return {
      title: r.title,
      done,
      total: sessions,
      next: n === null ? null : { href: sessionHref(slug, n), label: done ? `Continue at session ${n}` : "Start session 1" },
      href: trackHref(slug),
      unit: "session",
    };
  }
  if (r) {
    const done = (road.done[r.id] ?? []).filter((h) => r.steps.some((s) => s.href === h)).length;
    const n = nextStep(r, road);
    return {
      title: r.title,
      done,
      total: r.steps.length,
      next: n ? { href: n.step.href, label: done ? `Continue at step ${n.n}` : "Start step 1" } : null,
      href: `/start#${r.id}`,
      unit: "step",
    };
  }
  const t = trackToContinue(tracks);
  if (!t) return null;
  const entry = tracks.tracks[t.slug];
  return {
    title: t.title,
    done: Math.min(entry?.done.length ?? 0, t.total),
    total: t.total,
    next: { href: t.href, label: `Continue at session ${t.n}` },
    href: trackHref(t.slug),
    unit: "session",
  };
}

export interface MyCounts {
  sessions: number;
  tracksFinished: number;
  steps: number;
  essays: number;
  /** Study Bible chapters marked read (key livewell-progress-bible, lib/bible-notes). */
  chapters: number;
  /** Verses being learned in Memorize Scripture (key livewell-progress-scripture-memory-v2). */
  verses: number;
}

const isString = (x: unknown): x is string => typeof x === "string";
const hasVerses = (x: unknown): x is { verses: Record<string, unknown> } =>
  !!x && typeof x === "object" && !!(x as { verses?: unknown }).verses && typeof (x as { verses?: unknown }).verses === "object";

/** Small, kind counts of what this device has finished. No streaks, nothing that resets. */
export function myCounts(road: RoadProgress = readRoadProgress(), tracks: TracksProgress = readTracks()): MyCounts {
  const entries = Object.values(tracks.tracks);
  return {
    sessions: entries.reduce((n, e) => n + e.done.length, 0),
    tracksFinished: entries.filter((e) => e.total > 0 && e.done.length >= e.total).length,
    steps: Object.values(road.done).reduce((n, d) => n + d.length, 0),
    essays: getReadEssays().size,
    // Read by key here rather than through their libraries, so Home's card stays small.
    chapters: new Set(readStoredJSON<string[]>("livewell-progress-bible", isArrayOf(isString), [])).size,
    verses: Object.keys(readStoredJSON<{ verses: Record<string, unknown> } | null>("livewell-progress-scripture-memory-v2", (x): x is { verses: Record<string, unknown> } | null => x === null || hasVerses(x), null)?.verses ?? {}).length,
  };
}
