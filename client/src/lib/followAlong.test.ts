/**
 * Follow along with a film (lib/followAlong.ts): a captions file read into
 * captions, each caption matched to the written line it is a piece of, the
 * second each line starts, and the line being spoken at a given second.
 * Then every film, Short and remade film on the site: each of its captions
 * finds its line, in order, so no reader is sent to the wrong place.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { firstWords, followMap, lineAt, lineStarts, matchCues, parseVtt, plainWords, wordsAsText, wordsFileName } from "./followAlong";

const ROOT = path.resolve(__dirname, "../../..");
const json = (p: string) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));

const VTT = `WEBVTT

1
00:00:02.600 --> 00:00:05.000
In the beginning, God created

2
00:00:05.000 --> 00:00:07.400
the heavens &amp; the earth.

3
00:00:08.000 --> 00:00:10.250
“Let there be light,”

4
00:01:02.000 --> 00:01:04.500
and there was light.
`;

describe("parseVtt", () => {
  it("reads each caption's times and words, in order", () => {
    const cues = parseVtt(VTT);
    expect(cues).toHaveLength(4);
    expect(cues[0]).toEqual({ start: 2.6, end: 5, text: "In the beginning, God created" });
    expect(cues[1].text).toBe("the heavens & the earth.");
    expect(cues[3].start).toBe(62);
  });

  it("joins a caption set on two lines, and takes hours and bare minutes alike", () => {
    const cues = parseVtt("WEBVTT\n\n00:03.000 --> 00:05.000\none\ntwo\n\n01:00:00.500 --> 01:00:02.000\nthree\n");
    expect(cues).toEqual([
      { start: 3, end: 5, text: "one two" },
      { start: 3600.5, end: 3602, text: "three" },
    ]);
  });

  it("passes over what is not a caption", () => {
    expect(parseVtt("WEBVTT\n\nNOTE made by a script\n\n1\n00:00:01.000 --> 00:00:01.000\nnothing\n")).toEqual([]);
    expect(parseVtt("")).toEqual([]);
  });
});

describe("plainWords", () => {
  it("drops marks and case, and keeps a shortened word whole", () => {
    expect(plainWords("“Can’t you see?” God's 3:16.")).toEqual(["cant", "you", "see", "gods", "3", "16"]);
  });
});

describe("matchCues", () => {
  const lines = ["In the beginning, God created the heavens & the earth.", "A picture of the sky", "“Let there be light,” and there was light."];

  it("gives each caption the line it is a piece of", () => {
    expect(matchCues(parseVtt(VTT), lines)).toEqual([0, 0, 2, 2]);
  });

  it("steps over a line that is never spoken, and leaves it without a time", () => {
    const map = followMap(VTT, lines);
    expect(map.starts).toEqual([2.6, null, 8]);
  });

  it("finds a caption that differs from its line by a word or two", () => {
    const cues = [{ start: 1, end: 2, text: "In 1714, Gottfried Leibniz asked the first question" }];
    expect(matchCues(cues, ["Before it.", "In seventeen fourteen, Gottfried Leibniz asked the first question we're entitled to put."])).toEqual([1]);
    const near = [{ start: 1, end: 2, text: "Gottfried Leibnitz asked the first question we are entitled to put" }];
    expect(matchCues(near, ["Gottfried Leibniz asked the first question we were entitled to put."])).toEqual([0]);
  });

  it("marks nothing for a caption whose words are not in the lines", () => {
    const cues = [
      { start: 0, end: 1, text: "In the beginning, God created" },
      { start: 1, end: 2, text: "Subscribe for more films" },
      { start: 2, end: 3, text: "Let there be light" },
    ];
    expect(matchCues(cues, lines)).toEqual([0, -1, 2]);
  });

  it("gives a caption it could not find to the line on both sides of it", () => {
    const cues = [
      { start: 0, end: 1, text: "one two three four" },
      { start: 1, end: 2, text: "garbled" },
      { start: 2, end: 3, text: "six seven eight nine" },
    ];
    expect(matchCues(cues, ["one two three four five six seven eight nine"])).toEqual([0, 0, 0]);
  });

  it("never goes back: a phrase said twice is matched in order", () => {
    const twice = ["Holy, holy, holy.", "Something between them.", "Holy, holy, holy."];
    const cues = [
      { start: 0, end: 1, text: "Holy, holy, holy." },
      { start: 1, end: 2, text: "Something between them." },
      { start: 2, end: 3, text: "Holy, holy, holy." },
    ];
    expect(matchCues(cues, twice)).toEqual([0, 1, 2]);
  });

  it("a caption that runs from one line into the next belongs to the line it starts in", () => {
    const cues = [{ start: 0, end: 2, text: "the end of one. And the start" }];
    expect(matchCues(cues, ["This is the end of one.", "And the start of another."])).toEqual([0]);
  });
});

describe("lineStarts and lineAt", () => {
  const cues = parseVtt(VTT);
  const at = [0, 0, 2, 2];

  it("a line starts with its first caption", () => {
    expect(lineStarts(cues, at, 3)).toEqual([2.6, null, 8]);
  });

  it("names the line being spoken, and keeps it through the pause after it", () => {
    expect(lineAt(cues, at, 0)).toBe(-1);
    expect(lineAt(cues, at, 2.6)).toBe(0);
    expect(lineAt(cues, at, 6)).toBe(0);
    expect(lineAt(cues, at, 7.7)).toBe(0);
    expect(lineAt(cues, at, 8)).toBe(2);
    expect(lineAt(cues, at, 500)).toBe(2);
  });

  it("marks nothing while an unmatched caption is up", () => {
    expect(lineAt(cues, [0, -1, 2, 2], 5.5)).toBe(-1);
  });
});

describe("firstWords", () => {
  it("is the start of a line, for a button's name", () => {
    expect(firstWords("Like a game of telephone.")).toBe("Like a game of telephone.");
    expect(firstWords("The Bible was copied in many places and many languages, and thousands of those copies still exist.")).toBe("The Bible was copied in many places and…");
  });
});

describe("the words as a text file", () => {
  it("is the film's name, its address, and every line as written, a verse with its reference", () => {
    const text = wordsAsText("Can you trust the Bible?", "https://www.livewellbyjamesbell.co/books/the-reliability-of-scripture", [
      { lines: [{ text: "Like a game of telephone." }, { text: "The grass withers, the flower fades.", ref: "Isaiah 40:8, BSB" }] },
    ]);
    expect(text).toBe("Can you trust the Bible?\nhttps://www.livewellbyjamesbell.co/books/the-reliability-of-scripture\n\n\nLike a game of telephone.\n\nThe grass withers, the flower fades. (Isaiah 40:8, BSB)\n");
  });

  it("keeps a film's parts under their own headings", () => {
    const text = wordsAsText("A film", "https://example.test/a", [
      { title: "The first part", lines: [{ text: "One." }] },
      { title: "The second part", lines: [{ text: "Two." }] },
    ]);
    expect(text).toContain("THE FIRST PART\n\nOne.\n\n\nTHE SECOND PART\n\nTwo.\n");
  });

  it("names the file after the film", () => {
    expect(wordsFileName("Can you trust the Bible?")).toBe("can-you-trust-the-bible-words.txt");
    expect(wordsFileName("God's “good” plan")).toBe("gods-good-plan-words.txt");
    expect(wordsFileName("???")).toBe("film-words.txt");
  });
});

describe("every film on the site", () => {
  type Line = { text: string; shown?: boolean };
  const sets: { file: string; lines: Line[] }[] = [
    ...(json("client/src/data/narrated-films.json").films as { slug: string; lines: Line[] }[]).map((f) => ({ file: `films/${f.slug}`, lines: f.lines })),
    ...Object.entries(json("client/src/data/short-words.json") as Record<string, Line[]>).map(([id, lines]) => ({ file: `shorts/${id}`, lines })),
    ...Object.entries(json("client/src/data/remake-words.json") as Record<string, { lines: Line[] }[]>).map(([slug, parts]) => ({ file: `remakes/${slug}`, lines: parts.flatMap((p) => p.lines) })),
  ];

  it("has films, Shorts and remade films to hold", () => {
    expect(sets.length).toBeGreaterThan(300);
  });

  it("each caption finds its line, the lines are reached in order, and a spoken line has a time", () => {
    const bad: string[] = [];
    for (const { file, lines } of sets) {
      const map = followMap(fs.readFileSync(path.join(ROOT, `client/public/captions/${file}.vtt`), "utf8"), lines.map((l) => l.text));
      if (!map.cues.length) bad.push(`${file}: no captions`);
      const lost = map.at.filter((a) => a < 0).length;
      if (lost) bad.push(`${file}: ${lost} of ${map.cues.length} captions match no line`);
      if (map.at.some((a, i) => i > 0 && a >= 0 && map.at[i - 1] > a)) bad.push(`${file}: a caption goes back to an earlier line`);
      const starts = map.starts.filter((s): s is number => s !== null);
      if (starts.some((s, i) => i > 0 && s < starts[i - 1])) bad.push(`${file}: a later line starts before an earlier one`);
      // Only a narrated film marks what is shown, not spoken; there every other line must have a time.
      if (file.startsWith("films/")) {
        const silent = lines.filter((l, i) => !l.shown && map.starts[i] === null).length;
        if (silent) bad.push(`${file}: ${silent} spoken lines have no time`);
      }
      if (file.startsWith("shorts/") && map.starts.some((s) => s === null)) bad.push(`${file}: a line has no time`);
    }
    expect(bad).toEqual([]);
  });
});
