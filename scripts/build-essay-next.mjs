#!/usr/bin/env node
/**
 * Where each essay sends a reader next (client/src/data/essay-next.json), from
 * the judgments in essay-next-picks.json and the titles in the site's own
 * search index. Read by the essay page (components/AfterEssay.tsx) and by the
 * prerender (scripts/lib/essay-related.mjs), so a reader and a crawler are
 * offered the same way on.
 *
 *   node scripts/build-essay-next.mjs            write it (after `pnpm run search:index`)
 *   node scripts/build-essay-next.mjs --check    a content gate: fails by name
 *
 * It holds that every public essay has a way on, that no way on is a retired
 * essay or a missing page, that a care essay leads with help and offers no
 * book, and that the committed file is what these picks make.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadEssayShelf } from "./lib/shelf.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
const OUT = path.join(ROOT, "client/src/data/essay-next.json");
const picks = read("client/src/data/essay-next-picks.json");
const shelf = loadEssayShelf(ROOT);
const live = new Map(shelf.liveEssays().map((e) => [e.slug, shelf.overrideRecords.get(e.slug)?.title || e.title]));
const titles = new Map();
for (const s of read("client/public/search-index.json").sources) for (const e of s.entries) if (!titles.has(e.href)) titles.set(e.href, e.title);
// The libraries the site searches from their own lists.
for (const [file, key, base, title] of [
  ["client/public/studyguides/index.json", "guides", "/studyguides/", "title"],
  ["client/public/needs/index.json", "needs", "/help/", "title"],
  ["client/public/life/domains-index.json", "domains", "/life/", "title"],
  ["client/public/history/essays-index.json", "essays", "/theology/history/", "title"],
]) for (const e of read(file)[key]) if (!titles.has(base + e.slug)) titles.set(base + e.slug, e[title]);
titles.set("/study/bible/romans/13", "Romans 13");
const BOOKS = {
  "a-higher-allegiance": "A Higher Allegiance",
  "blind-spots": "Blind Spots",
  "why-believe": "Why Believe?",
  "the-end-of-christian-america": "The End of Christian America",
};
const CARE_START = /^\/(help|studyguides\/lament$)/;

const bad = [];
const deeperOf = (href, who) => {
  const title = titles.get(href);
  if (!title) bad.push(`${who}: ${href} is not in the search index`);
  return { href, title: title ?? "" };
};
const essays = {};
for (const [slug, [topic, next, deeper, book]] of Object.entries(picks.essays)) {
  if (!live.has(slug)) bad.push(`${slug}: not a public essay on the shelf`);
  if (!live.has(next) || next === slug) bad.push(`${slug}: next is ${next}, which is not another public essay`);
  if (!picks.topics[topic]) bad.push(`${slug}: no topic ${topic}`);
  if (book && !BOOKS[book]) bad.push(`${slug}: no book ${book}`);
  if (topic === "care" && (book || !CARE_START.test(deeper))) bad.push(`${slug}: a care essay leads with help and offers no book`);
  essays[slug] = { topic, next, deeper: deeperOf(deeper, slug), ...(book ? { book: { href: `/books/${book}`, title: BOOKS[book] } } : {}) };
}
for (const slug of live.keys()) if (!essays[slug]) bad.push(`${slug}: a public essay with no way on (add it to essay-next-picks.json)`);
const sections = Object.fromEntries(Object.entries(picks.sections).map(([id, s]) => [id, { topic: s.topic, deeper: deeperOf(s.deeper, `section ${id}`) }]));
if (bad.length) {
  console.error(`[essay-next] ${bad.length} to fix\n  ${bad.join("\n  ")}`);
  process.exit(1);
}
const text = `${JSON.stringify({ $comment: "Written by scripts/build-essay-next.mjs from essay-next-picks.json. Do not edit.", topics: picks.topics, sections, essays }, null, 1)}\n`;
if (process.argv.includes("--check")) {
  if (!fs.existsSync(OUT) || fs.readFileSync(OUT, "utf8") !== text) {
    console.error("[essay-next] essay-next.json is out of date; run node scripts/build-essay-next.mjs");
    process.exit(1);
  }
  console.log(`[essay-next] ${Object.keys(essays).length} essays, each with a way on`);
} else {
  fs.writeFileSync(OUT, text);
  console.log(`[essay-next] wrote ${Object.keys(essays).length} essays`);
}
