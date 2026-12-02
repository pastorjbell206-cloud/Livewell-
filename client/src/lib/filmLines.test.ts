/**
 * The one line a film's card shows is the film's own text, never written
 * for the card: an Explorer film's own line, else the first sentences the
 * film speaks.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import words from "@/data/narrated-films.json";
import { FILMS } from "./filmLibrary";

const PUB = path.resolve(__dirname, "../../public");
const explorer = (JSON.parse(fs.readFileSync(path.join(PUB, "explorer/index.json"), "utf8")) as { films: { slug: string; line?: { older?: string; younger?: string } }[] }).films;
const spoken = new Map((words as { films: { slug: string; lines: { text: string; shown?: boolean }[] }[] }).films.map((f) => [f.slug, f.lines.filter((l) => !l.shown).map((l) => l.text).join(" ").replace(/\s+/g, " ")]));

describe("a film card's line", () => {
  it("is on every card", () => {
    expect(FILMS.filter((f) => !f.line || f.line.length < 20).map((f) => f.slug)).toEqual([]);
  });

  it("is the film's own text", () => {
    const strays = FILMS.filter((f) => {
      const own = f.page === `/study/explorer/watch/${f.slug}` ? explorer.find((e) => e.slug === f.slug)?.line : undefined;
      const ownLine = (own?.older || own?.younger || "").trim();
      return ownLine ? f.line !== ownLine : !spoken.get(f.slug)!.startsWith(f.line);
    });
    expect(strays.map((f) => f.slug)).toEqual([]);
  });

  it("ends on a whole sentence", () => {
    expect(FILMS.filter((f) => !/[.?!][”"’']?$/.test(f.line)).map((f) => f.slug)).toEqual([]);
  });
});
