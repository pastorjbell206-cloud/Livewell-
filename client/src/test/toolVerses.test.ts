/**
 * Every verse the study tools quote is the Berean Standard Bible, word for
 * word (2026-12-24). Five tools once quoted other translations without saying
 * so. Each quoted run, between one " … " and the next, has to sit in the
 * passage its reference names, read from the Study Bible's own text files.
 */
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(__dirname, "../../..");
const TEXT = path.join(ROOT, "client/public/bible/text");
const TOOLS = ["BibleReference", "PastorBurnout", "DeepBibleCompanion", "Proverbs31", "VerseFinder"];
const RECORD = /\b(?:ref|reference):\s*"([^"]+)",(?:\s*summary:\s*"(?:[^"\\]|\\.)*",)?\s*text:\s*("(?:[^"\\]|\\.)*")/g;
const flat = (s: string) => s.replace(/[“”‘]/g, "").replace(/’(?=\W|$)/g, "").replace(/— /g, "—").replace(/\s+/g, " ").trim();
/** A run that stops mid-sentence is closed with a full stop. */
const run = (s: string) => flat(s).replace(/\.$/, "");
const slugOf = (name: string) => {
  const s = name.toLowerCase().replace(/ /g, "-");
  return s === "psalm" ? "psalms" : s;
};

/** The words of every chapter a reference touches, in order. */
function chaptersOf(reference: string): string {
  let book = "";
  const out: string[] = [];
  for (const part of reference.replace(/\(.*?\)/g, "").split(";")) {
    const m = part.trim().match(/^((?:[1-3] )?[A-Za-z][A-Za-z ]*?)(?: (\d.*))?$/);
    if (m) book = slugOf(m[1].trim());
    const rest = m ? m[2] : part.trim();
    const dir = path.join(TEXT, book);
    const chapters = new Set<number>();
    if (!rest) fs.readdirSync(dir).forEach((f) => chapters.add(parseInt(f, 10)));
    else if (rest.includes(":")) {
      const nums = [...rest.matchAll(/(\d+):/g)].map((x) => Number(x[1]));
      for (let c = nums[0]; c <= nums[nums.length - 1]; c += 1) chapters.add(c);
    } else for (const run of rest.split(",")) {
      const [a, b = a] = run.trim().split("-").map(Number);
      for (let c = a; c <= b; c += 1) chapters.add(c);
    }
    for (const c of [...chapters].sort((a, b) => a - b)) {
      const { verses } = JSON.parse(fs.readFileSync(path.join(dir, `${c}.json`), "utf8")) as { verses: { t: string }[] };
      out.push(verses.map((v) => v.t).join(" "));
    }
  }
  return flat(out.join(" "));
}

describe("the study tools' verses", () => {
  it.each(TOOLS)("%s quotes the Berean Standard Bible exactly, and says so", (tool) => {
    const src = fs.readFileSync(path.join(ROOT, `client/src/pages/tools/${tool}.tsx`), "utf8");
    let checked = 0;
    for (const [, reference, raw] of src.matchAll(RECORD)) {
      const text = JSON.parse(raw) as string;
      if (text.startsWith("[This is not a single passage")) continue;
      const passage = chaptersOf(reference);
      for (const quoted of text.split(" … ")) expect(passage, `${reference}: ${quoted}`).toContain(run(quoted));
      checked += 1;
    }
    expect(checked).toBeGreaterThan(5);
    expect(src).toContain('<ScriptureNote rendering="bsb" />');
    expect(src).not.toMatch(/rendering="(unverified|abridged)"/);
  });
});
