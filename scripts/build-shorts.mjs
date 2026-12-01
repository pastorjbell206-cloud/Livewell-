#!/usr/bin/env node
/**
 * build-shorts.mjs: the one-minute Shorts and the remade essay and sermon
 * films, as the data the site reads. James (2026-12-01): "Host on the site":
 * the site's own player, the files in the Vercel Blob store, no YouTube embed.
 *
 * The videos are made outside the repo (scripts/lib/shorts-source.mjs says
 * where). This script reads that folder and writes:
 *
 *   client/src/data/shorts.json        every Short: id, title, hook title, its
 *       /questions page, length, and whether that page is a care page. A
 *       Short's video and cover are <host>/<id>.mp4 and <host>/<id>-cover.jpg.
 *   client/src/data/short-words.json   id -> every line the Short speaks
 *       (loaded only when someone reads the words or searches)
 *   client/src/data/remakes.json       every remade film: slug, title, length,
 *       shape, what it was made from, the site page it belongs to if any
 *   client/src/data/remake-words.json  slug -> its spoken words, by section
 *
 * Nothing is typed: titles, hooks and words are the scripts' own. A Short is
 * listed only when its page is a live piece of client/public/questions; an
 * orphan is reported and left out. The Shorts James is holding are refused by
 * id (HELD_PREFIXES) even if their files turn up.
 *
 *   node scripts/build-shorts.mjs          write (on James's Mac)
 *   node scripts/build-shorts.mjs --check  fail if the files are stale
 *
 * Where the folder is absent (CI, another machine) --check cannot rebuild, so
 * it holds the committed files to the site instead: every page still exists
 * and is live, no held Short is listed, care pages are marked as the question
 * pages now read. After adding or changing a video, run this on the Mac and
 * commit all four files; then scripts/publish-shorts.mjs uploads the videos.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { loadQuestions } from "./lib/questions.mjs";
import { loadShelfData } from "./lib/shelf.mjs";
import { HELD_PAGES, HOST, SRC, isHeld, probeMp4, readRemakes, readShorts, sourceExists } from "./lib/shorts-source.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CHECK = process.argv.includes("--check");
const FILES = {
  shorts: "client/src/data/shorts.json",
  shortWords: "client/src/data/short-words.json",
  remakes: "client/src/data/remakes.json",
  remakeWords: "client/src/data/remake-words.json",
};
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));

/* ── The question pages, as the site has them ── */
const questions = loadQuestions(ROOT);
const areas = questions.areas.filter((a) => a.live);
const pageAt = new Map();
areas.forEach((a, i) => a.pieces.filter((p) => p.live).forEach((p, j) => pageAt.set(`/questions/${a.slug}/${p.slug}`, [i, j])));
/**
 * A care page: the piece itself sends a reader to Find Help (its short answer,
 * a part of it, or its "On the site" list). Read from the page, never typed.
 */
const careCache = new Map();
function isCarePage(page) {
  if (!careCache.has(page)) {
    const [, , area, slug] = page.split("/");
    const piece = read(`client/public/questions/${area}/${slug}.json`);
    const text = JSON.stringify([piece.shortAnswer, piece.sections, piece.onSite]);
    careCache.set(page, /\(\/help\)|Find Help/.test(text));
  }
  return careCache.get(page);
}

/* ── The pages a remake can belong to ── */
const bookShelf = fs.readFileSync(path.join(ROOT, "client/src/lib/bookShelf.ts"), "utf8");
const shelf = loadShelfData(ROOT);
const plain = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
function pageOfRemake(source, slug) {
  if (source.kind === "book") {
    const href = read("scripts/remake-pages.json").books[source.name];
    if (!href) return null;
    const entry = bookShelf.match(new RegExp(`href: "${href}",[\\s\\S]*?title: "([^"]+)"`));
    if (!entry) throw new Error(`${slug}: ${href} is not on the book shelf (client/src/lib/bookShelf.ts)`);
    return { href, title: entry[1] };
  }
  if (source.kind === "essay") {
    // Only an essay on the shelf, by its own title, and only once it is public.
    const essay = shelf.essays.find((e) => plain(e.title) === plain(source.name));
    const isPublic = essay && (essay.status === "live" || fs.existsSync(path.join(ROOT, "client/public/essays", `${essay.slug}.json`)));
    return isPublic ? { href: `/writing/${essay.slug}`, title: essay.title } : null;
  }
  return null;
}

/** Problems with the data whatever made it: these hold with or without the source folder. */
function problems(shorts, remakes) {
  const out = [];
  const seen = new Set();
  for (const s of shorts.shorts) {
    if (seen.has(s.id)) out.push(`${s.id}: listed twice`);
    seen.add(s.id);
    if (isHeld(s.id) || HELD_PAGES.includes(s.page)) out.push(`${s.id}: held for James and must not be listed`);
    else if (!pageAt.has(s.page)) out.push(`${s.id}: its page ${s.page} is not a live question page`);
    else if (Boolean(s.care) !== isCarePage(s.page)) out.push(`${s.id}: care page marking is stale for ${s.page}`);
  }
  const slugs = new Set();
  for (const r of remakes.remakes) {
    if (slugs.has(r.slug)) out.push(`${r.slug}: two remakes share this address`);
    slugs.add(r.slug);
    const now = pageOfRemake(r.source, r.slug);
    if ((r.page?.href ?? null) !== (now?.href ?? null)) out.push(`${r.slug}: the page it belongs to has changed (${r.page?.href ?? "none"} -> ${now?.href ?? "none"})`);
  }
  return out;
}

if (!sourceExists()) {
  if (!CHECK) {
    console.error(`The videos' folder is not here: ${SRC}\nRun this on the Mac that holds it, or set LIVEWELL_SHORTS_SRC.`);
    process.exit(1);
  }
  const shorts = read(FILES.shorts);
  const remakes = read(FILES.remakes);
  const words = read(FILES.shortWords);
  const rwords = read(FILES.remakeWords);
  const bad = problems(shorts, remakes);
  for (const s of shorts.shorts) if (!words[s.id]?.length) bad.push(`${s.id}: no spoken words in ${FILES.shortWords}`);
  for (const id of Object.keys(words)) if (isHeld(id)) bad.push(`${id}: held words are in ${FILES.shortWords}`);
  for (const r of remakes.remakes) if (!rwords[r.slug]?.length) bad.push(`${r.slug}: no spoken words in ${FILES.remakeWords}`);
  if (bad.length) {
    console.error(bad.join("\n"));
    process.exit(1);
  }
  console.log(`${shorts.shorts.length} Shorts, ${remakes.remakes.length} remade films: committed data holds (the videos' folder is not on this machine, so nothing was rebuilt)`);
  process.exit(0);
}

/* ── Build from the folder ── */
const src = readShorts();
const orphans = src.shorts.filter((s) => !pageAt.has(s.page));
const listed = src.shorts
  .filter((s) => pageAt.has(s.page))
  // the site's own order: area, then page, then the Short's id
  .sort((a, b) => pageAt.get(a.page)[0] - pageAt.get(b.page)[0] || pageAt.get(a.page)[1] - pageAt.get(b.page)[1] || a.id.localeCompare(b.id));

// The same Short made twice (the two sets were written apart): keep the first.
const key = (s) => plain(s.lines.map((l) => l.text).join(" "));
const firstBy = new Map();
const folded = [];
const unique = listed.filter((s) => {
  for (const k of [`w:${key(s)}`, `h:${s.page}|${plain(s.hookTitle)}`]) {
    if (firstBy.has(k)) {
      folded.push(`${s.id} is ${firstBy.get(k)} again`);
      return false;
    }
  }
  firstBy.set(`w:${key(s)}`, s.id);
  firstBy.set(`h:${s.page}|${plain(s.hookTitle)}`, s.id);
  return true;
});

const shortsOut = {
  host: `${HOST}/shorts`,
  areas: areas.map((a) => ({ slug: a.slug, title: a.title })).filter((a) => unique.some((s) => s.page.startsWith(`/questions/${a.slug}/`))),
  shorts: unique.map((s) => ({ id: s.id, title: s.title, hookTitle: s.hookTitle, page: s.page, seconds: probeMp4(s.video).seconds, ...(isCarePage(s.page) ? { care: true } : {}) })),
};
const shortWordsOut = Object.fromEntries(unique.map((s) => [s.id, s.lines]));

const remakesOut = {
  host: `${HOST}/remakes`,
  remakes: readRemakes().map((r) => {
    const v = probeMp4(r.video);
    const page = pageOfRemake(r.source, r.slug);
    return { slug: r.slug, title: r.title, seconds: v.seconds, ...(v.height > v.width ? { vertical: true } : {}), source: r.source, ...(page ? { page } : {}) };
  }),
};
const remakeWordsOut = Object.fromEntries(readRemakes().map((r) => [r.slug, r.sections]));

const bad = problems(shortsOut, remakesOut);
if (bad.length) {
  console.error(bad.join("\n"));
  process.exit(1);
}

const out = [
  [FILES.shorts, JSON.stringify(shortsOut, null, 1) + "\n"],
  [FILES.shortWords, JSON.stringify(shortWordsOut) + "\n"],
  [FILES.remakes, JSON.stringify(remakesOut, null, 1) + "\n"],
  [FILES.remakeWords, JSON.stringify(remakeWordsOut) + "\n"],
];
let stale = 0;
for (const [file, text] of out) {
  const full = path.join(ROOT, file);
  if (fs.existsSync(full) && fs.readFileSync(full, "utf8") === text) continue;
  if (CHECK) {
    console.error(`stale: ${file} (run node scripts/build-shorts.mjs)`);
    stale++;
  } else {
    fs.writeFileSync(full, text);
    console.log(`wrote ${file}`);
  }
}
if (stale) process.exit(1);

const pages = new Set(unique.map((s) => s.page));
console.log(`${unique.length} Shorts on ${pages.size} question pages (${unique.filter((s) => isCarePage(s.page)).length} on care pages)${CHECK ? ", data files current" : ""}`);
console.log(`${remakesOut.remakes.length} remade films, ${remakesOut.remakes.filter((r) => r.page).length} with a page of their own on the site`);
if (src.held.length) console.log(`held, not listed: ${src.held.join(", ")}`);
if (folded.length) console.log(`the same Short twice, listed once:\n  ${folded.join("\n  ")}`);
if (src.skipped.length) console.log(`not listed, a file is missing:\n  ${src.skipped.join("\n  ")}`);
if (orphans.length) console.log(`orphans, no live question page:\n  ${orphans.map((s) => `${s.id} -> ${s.page}`).join("\n  ")}`);
for (const r of remakesOut.remakes) console.log(`  remake ${r.slug}: ${r.source.kind} "${r.source.name}" -> ${r.page?.href ?? "no page on the site"}`);
