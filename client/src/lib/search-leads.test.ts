/**
 * The reviewed list of pages that lead a plain question (data/search-leads.json,
 * leadsFor in searchMend.ts), run over the entries the search page itself
 * holds: every page named is one the search has, every ask reaches its page,
 * and a search the list was not written for is left alone.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import leadRules from "@/data/search-leads.json";
import { LIBRARY_SOURCES } from "@/lib/catalog";
import { ESSAY_OVERRIDES } from "@/lib/essayOverrides.generated";
import { findEntries, leadsFor } from "@/lib/searchMend";
import { crisisTopicsFor, essayEntries, indexEntries, libraryEntries } from "@/lib/siteSearch";
import { isPublicEssay } from "@/lib/shelf";
import { TOOLS } from "@/lib/toolsList";

const PUBLIC = path.resolve(__dirname, "../../public");
const read = (url: string) => JSON.parse(fs.readFileSync(path.join(PUBLIC, url), "utf8"));
const entries = [
  ...essayEntries(ESSAY_OVERRIDES, (slug) => isPublicEssay(slug)),
  ...LIBRARY_SOURCES.flatMap((s) => libraryEntries(s, read(s.url))),
  ...indexEntries(read("search-index.json")),
  ...TOOLS.map((t) => ({ title: t.name, blurb: t.job, facet: "Tool", sourceLabel: "Tools", href: t.href, indexHref: "/tools" })),
];
const hrefs = new Set(entries.map((e) => e.href));
const first = (q: string) => findEntries(entries, q).items[0]?.href;

describe("the pages that lead a plain question", () => {
  it("are all pages the search has", () => {
    expect(leadRules.leads.flatMap((r) => r.to).filter((href) => !hrefs.has(href))).toEqual([]);
  });

  it("are reached by every ask, and no ask is listed twice", () => {
    const missed = leadRules.leads.flatMap((r) => r.asks.filter((ask) => leadsFor(ask)[0] !== r.to[0]));
    expect(missed).toEqual([]);
    const asks = leadRules.leads.flatMap((r) => r.asks);
    expect(asks.filter((a, i) => asks.indexOf(a) !== i)).toEqual([]);
  });

  it.each([
    ["How do I become a Christian?", "/tracks/new-to-this"],
    ["how to forgive my dad", "/help/cant-forgive"],
    ["can God forgive me", "/wisdom/gods-love"],
    ["does god forgive divorce", "/help/divorce"],
    ["my mom has cancer", "/help/diagnosis"],
    ["my husband hits me", "/wisdom/toxic-relationships"],
    ["speaking in tongues", "/study/bible/doctrines/gifts"],
    ["what is the unforgivable sin", "/theology/questions#unforgivable-sin"],
    ["once saved always saved", "/answers/can-you-lose-your-salvation"],
    ["kids devotional", "/family/devotions"],
    ["dinosaurs", "/questions/science/how-old-is-the-earth"],
    ["refund", "/terms"],
    ["my son is an addict", "/help/addiction"],
    ["bullying", "/tracks/teens-hard-things/3"],
    ["my parents are getting divorced", "/tracks/teens-hard-things/2"],
    ["anxiety", "/help/anxiety"],
    ["prayer for my child", "/tools/prayer-generator"],
    ["book of john", "/study/bible/john"],
  ])("%s opens %s", (q, href) => {
    expect(first(q)).toBe(href);
  });

  it("answers a parent's question with the page on it, and no guesses beside it", () => {
    expect(findEntries(entries, "my son is gay")).toEqual({ items: [expect.objectContaining({ href: "/questions/morality/what-the-bible-says-about-homosexuality" })] });
  });

  it("does not take a general word for the harder question", () => {
    expect(leadsFor("abortion")).toEqual([]);
    expect(leadsFor("i had an abortion")[0]).toBe("/wisdom/gods-love");
    expect(leadsFor("forgiveness of sins")).toEqual([]);
    expect(leadsFor("the gospel of john")).toEqual([]);
    expect(leadsFor("nicene creed")).toEqual([]);
    expect(leadsFor("")).toEqual([]);
  });

  it("shows no page for a word the spelling mend only guessed at", () => {
    const { items, mended } = findEntries(entries, "bullying");
    expect(mended).toBeUndefined();
    expect(items.map((e) => e.href)).toEqual(["/tracks/teens-hard-things/3", "/tracks/family-hard-times/6"]);
  });

  it("leaves the help lines to come first", () => {
    expect(crisisTopicsFor("my husband hits me")).toContain("abuse");
  });
});
