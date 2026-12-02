/**
 * Captions for the hosted videos: the rules that make a WebVTT file from a
 * film's own timings (scripts/lib/captions.mjs), the files themselves, and
 * the choice kept on the device.
 */
import fs from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
// @ts-expect-error a plain script module, shared with scripts/build-captions.mjs
import { MAX_CHARS, cuesFromSrt, cuesFromTimeline, pieces, stamp, toVtt, vttProblems, vttWords } from "../../../scripts/lib/captions.mjs";
import { CAPTIONS_KEY, CAPTIONS_START_ON, captionsFor, readCaptionsOn, saveCaptionsOn } from "./captions";
import { FILMS } from "./filmLibrary";
import { REMAKES } from "./remakes";
import { SHORTS } from "./shorts";

const ROOT = path.resolve(__dirname, "../../..");
const file = (address: string) => path.join(ROOT, "client/public", decodeURIComponent(address));

describe("making captions", () => {
  it("writes times as hh:mm:ss.mmm", () => {
    expect(stamp(0)).toBe("00:00:00.000");
    expect(stamp(62.3456)).toBe("00:01:02.346");
    expect(stamp(3723.05)).toBe("01:02:03.050");
  });

  it("cuts a long line into captions without changing a word", () => {
    const verse = "For God so loved the world that He gave His one and only Son, that everyone who believes in Him shall not perish but have eternal life. For God did not send His Son into the world to condemn the world, but to save the world through Him.";
    const parts: string[] = pieces(verse);
    expect(parts.length).toBeGreaterThan(1);
    expect(parts.every((p) => p.length <= MAX_CHARS)).toBe(true);
    expect(parts.join(" ")).toBe(verse);
  });

  it("never parts a book from its chapter", () => {
    const parts: string[] = pieces("From about 1980, Rollen Stewart held up John 3:16 signs at televised sporting events.");
    expect(parts.some((p) => /John$/.test(p))).toBe(false);
    expect(parts.join(" ")).toContain("John 3:16");
  });

  it("gives each piece its share of the line's time, in order, with no overlap", () => {
    const cues = cuesFromTimeline({ chapters: [{ lines: [{ text: `${"word ".repeat(30).trim()}.`, start: 2, end: 12 }, { text: "Next.", start: 12.5, end: 13 }] }] });
    expect(cues[0].start).toBe(2);
    expect(cues[cues.length - 2].end).toBe(12);
    for (let i = 1; i < cues.length; i++) expect(cues[i].start).toBeGreaterThanOrEqual(cues[i - 1].end);
    const vtt: string = toVtt(cues);
    expect(vtt.startsWith("WEBVTT\n\n1\n00:00:02.000 --> ")).toBe(true);
    expect(vttProblems(vtt)).toEqual([]);
  });

  it("reads an .srt, mends an overlap and escapes what WebVTT must", () => {
    const srt = "1\n00:00:03,000 --> 00:00:05,500\nTom & Jerry <said>\n\n2\n00:00:05,140 --> 00:00:10,220\nSecond line,\nstill the second.\n";
    const cues = cuesFromSrt(srt);
    expect(cues).toHaveLength(2);
    expect(cues[0].end).toBe(5.14);
    const vtt: string = toVtt(cues);
    expect(vtt).toContain("Tom &amp; Jerry &lt;said&gt;");
    expect(vtt).toContain("00:00:05.140 --> 00:00:10.220\nSecond line,\nstill the second.");
    expect(vttProblems(vtt)).toEqual([]);
    expect(vttWords(vtt)).toBe("Tom & Jerry <said> Second line, still the second.");
  });

  it("names what is wrong with a bad file", () => {
    expect(vttProblems("1\n00:00:01.000 --> 00:00:02.000\nHi\n")[0]).toMatch(/WEBVTT/);
    expect(vttProblems("WEBVTT\n\n1\n00:00:03.000 --> 00:00:05.000\nA\n\n2\n00:00:04.000 --> 00:00:06.000\nB\n").join()).toMatch(/overlaps/);
    expect(vttProblems("WEBVTT\n\n1\n00:03,000 --> 00:05,000\nA\n").join()).toMatch(/hh:mm:ss\.mmm/);
  });
});

describe("the caption files", () => {
  it("has a sound file for every film, Short and remade film the site lists", () => {
    const all = [...FILMS.map((f) => captionsFor("films", f.slug)), ...SHORTS.map((s) => captionsFor("shorts", s.id)), ...REMAKES.map((r) => captionsFor("remakes", r.slug))];
    const bad = all.filter((a) => !fs.existsSync(file(a)) || vttProblems(fs.readFileSync(file(a), "utf8")).length > 0);
    expect(bad).toEqual([]);
  });

  it("speaks a film's Scripture exactly as its timeline has it", () => {
    const timeline = JSON.parse(fs.readFileSync(path.join(ROOT, "film/john-3-16/timeline.json"), "utf8")) as { chapters: { lines: { text: string }[] }[] };
    const spoken = timeline.chapters.flatMap((c) => c.lines.map((l) => l.text)).join(" ");
    expect(vttWords(fs.readFileSync(file(captionsFor("films", "john-3-16")), "utf8"))).toBe(spoken.replace(/\s+/g, " ").trim());
  });
});

describe("the captions choice", () => {
  beforeEach(() => window.localStorage.clear());

  it("starts as the site sets it, then keeps what the viewer chose", () => {
    expect(readCaptionsOn()).toBe(CAPTIONS_START_ON);
    expect(saveCaptionsOn(true)).toBe(true);
    expect(readCaptionsOn()).toBe(true);
    saveCaptionsOn(false);
    expect(readCaptionsOn()).toBe(false);
  });

  it("ignores a stored value that is not a choice", () => {
    window.localStorage.setItem(CAPTIONS_KEY, JSON.stringify({ on: "yes" }));
    expect(readCaptionsOn()).toBe(CAPTIONS_START_ON);
  });
});
