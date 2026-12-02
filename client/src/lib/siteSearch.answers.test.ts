/**
 * Search that answers (world-class 3.3): a verse in any form a reader types or
 * says ("John three sixteen", "John chapter 3 verse 16", "jhon 3 16"), the
 * site's own answer ahead of a page that only shares words with a question,
 * a page's parts folded under the page, and the rest grouped by where they sit.
 */
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

import { indexEntries, isQuestion, loadPassageParser, passageFor, rankEntries, scoreEntry, spokenRef, type SearchEntry } from "./siteSearch";
import { groupResults, withoutParts } from "@/pages/Search";

const PUBLIC = path.resolve(__dirname, "../../public");

describe("spokenRef", () => {
  it("writes a reference said in words in figures, chapter and verse kept apart", () => {
    expect(spokenRef("John three sixteen")).toBe("john 3 16");
    expect(spokenRef("Psalm one hundred nineteen")).toBe("psalm 119");
    expect(spokenRef("Psalm a hundred and fifty")).toBe("psalm 150");
    expect(spokenRef("psalm twenty-three")).toBe("psalm 23");
    expect(spokenRef("Romans eight twenty eight")).toBe("romans 8 28");
    expect(spokenRef("John chapter 3 verse 16")).toBe("john 3 16");
    expect(spokenRef("first John one nine")).toBe("first john 1 9");
    // Words that are not numbers are left alone.
    expect(spokenRef("how to pray")).toBe("how to pray");
  });
});

describe("passageFor", () => {
  it("opens the verse however it is written", async () => {
    const p = await loadPassageParser();
    const at = (q: string) => passageFor(q, p)?.href;
    for (const q of ["John 3:16", "john 3 16", "jn 3:16", "John 3.16", "John three sixteen", "John chapter 3 verse 16", "John 3 v 16", "jhon 3 16"]) {
      expect(at(q), q).toBe("/study/bible/john/3#v16");
    }
    expect(at("Psalm twenty three")).toBe("/study/bible/psalms/23");
    expect(at("first John one nine")).toBe("/study/bible/1-john/1#v9");
    expect(at("romens 8:28")).toBe("/study/bible/romans/8#v28");
    expect(at("phillipians 4 13")).toBe("/study/bible/philippians/4#v13");
    expect(at("1 corinthans 13")).toBe("/study/bible/1-corinthians/13");
    // A book alone opens its page; a plain question, or a word near a book's name with no chapter, opens nothing.
    expect(passageFor("Mark", p)).toMatchObject({ href: "/study/bible/mark", book: true });
    expect(passageFor("three ways to pray", p)).toBeNull();
    expect(passageFor("love 1", p)).toBeNull();
    expect(passageFor("anxiety", p)).toBeNull();
  });
});

describe("the ranking", () => {
  const entries: SearchEntry[] = indexEntries(JSON.parse(fs.readFileSync(path.join(PUBLIC, "search-index.json"), "utf8")));

  it("knows a question in plain words", () => {
    expect(isQuestion("Why does God allow suffering?")).toBe(true);
    expect(isQuestion("is christianity true")).toBe(true);
    expect(isQuestion("anxiety")).toBe(false);
  });

  it("puts a title asked the reader's way, and the site's answers, ahead of a page that only shares the words", () => {
    const top = rankEntries(entries, "Why does God allow suffering?").slice(0, 3).map((e) => e.sourceLabel);
    expect(top[0]).toBe("Honest Answers");
    const answer = (title: string) => entries.find((e) => e.title === title)!;
    // Most of the question's words in the title count, though not every one.
    const good = answer("If God is good, why is there so much suffering?");
    expect(scoreEntry(good, "why does God allow suffering")).toBeGreaterThan(scoreEntry({ ...good, title: "Suffering" }, "why does God allow suffering"));
  });

  it("never lets the lean toward answers lift a page above one named exactly by the search", () => {
    const named = { title: "Anxiety and Worry", blurb: "", sourceLabel: "Main Pages" };
    const answer = { title: "Is my anxiety a sign of weak faith?", blurb: "worry", sourceLabel: "Honest Answers" };
    expect(scoreEntry(named, "anxiety and worry")).toBeGreaterThan(scoreEntry(answer, "anxiety and worry"));
  });
});

describe("the results page's order", () => {
  const e = (href: string, sourceLabel: string): SearchEntry => ({ href, sourceLabel, title: href, blurb: "", indexHref: "/" });

  it("folds a page's parts under the page", () => {
    const list = [e("/wisdom/anxiety", "What the Bible Says"), e("/wisdom/anxiety#misread", "What the Bible Says"), e("/skeptics#film", "Films")];
    expect(withoutParts(list).map((x) => x.href)).toEqual(["/wisdom/anxiety", "/skeptics#film"]);
  });

  it("groups by where a result sits, each group where its best result ranked", () => {
    const groups = groupResults([e("/answers/a", "Honest Answers"), e("/wisdom/b", "What the Bible Says"), e("/answers/c", "Honest Answers")]);
    expect(groups.map((g) => [g.label, g.entries.length])).toEqual([["Honest Answers", 2], ["What the Bible Says", 1]]);
  });

  it("puts the libraries written as answers first for a question", () => {
    const list = [e("/life/a", "The Integrated Life"), e("/answers/b", "Honest Answers"), e("/writing/c", "Essays")];
    expect(groupResults(list).map((g) => g.label)).toEqual(["The Integrated Life", "Honest Answers", "Essays"]);
    expect(groupResults(list, true).map((g) => g.label)).toEqual(["Honest Answers", "The Integrated Life", "Essays"]);
  });
});
