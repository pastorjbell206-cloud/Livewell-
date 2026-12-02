#!/usr/bin/env node
/**
 * build-narrated-films.mjs: the list of narrated films that are live on the site.
 *
 * A narrated film is made in film/<slug>/ (film/README.md). Its MP4 and poster
 * are not in the repo: they sit in the Vercel Blob store "livewell-films",
 * uploaded as films/<slug>.mp4 and films/<slug>-poster.jpg by
 * scripts/publish-narrated-films.mjs, which also adds the slug to
 * scripts/narrated-films-live.json and runs this script. This script reads
 * each live film's own files and writes:
 *
 *   client/src/data/narrated-films.json       every live film: title, page,
 *       video and poster address, length, and every spoken line in order with
 *       its Scripture reference (the "Read the words" list)
 *   client/src/data/narrated-film-pages.json  page address -> film slug (small;
 *       pages read this to know whether they have a film)
 *   client/src/data/narrated-film-library.json  the film library's cards
 *       (/study/films): every live film in the order it went live, with its
 *       series (scripts/lib/film-series.mjs) and no spoken words, and each
 *       series' films in watching order
 *   client/src/data/narrated-film-count.json  how many films are live, for
 *       the site catalogue (client/src/lib/siteCatalog.ts)
 *   client/src/data/narrated-film-heads.json  each film's name and length and
 *       each series' films in order, nothing else (small; a page holds the
 *       film block's exact place with it while the film's own script loads,
 *       so nothing jumps: components/NarratedFilmFrame.tsx)
 *
 * No page holds a typed list: components/NarratedFilm.tsx reads these files.
 *
 *   node scripts/build-narrated-films.mjs          write
 *   node scripts/build-narrated-films.mjs --check  fail if either file is stale
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { SERIES, isCarePage, seriesOf } from "./lib/film-series.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CHECK = process.argv.includes("--check");
const BLOB = "https://6tank2ikr2l6p1eo.public.blob.vercel-storage.com/films";

/** Films James has said may be on the site, in the order they went live: scripts/narrated-films-live.json,
 *  which scripts/publish-narrated-films.mjs adds to when it uploads a film. */
const LIVE = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/narrated-films-live.json"), "utf8"));

const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
/** slug -> the series the film's own script names, where it names one. */
const OWN_SERIES = {};
const films = LIVE.map((slug) => {
  const script = read(`film/${slug}/script.json`);
  const timeline = read(`film/${slug}/timeline.json`);
  if (!script.page) throw new Error(`${slug}: script.json has no page`);
  if (script.series) OWN_SERIES[slug] = script.series;
  const lines = [];
  for (const ch of script.chapters) {
    const sc = ch.scripture;
    const body = sc ? sc.text.replace(/\.$/, "") : null;
    let placed = false;
    for (const text of ch.lines) {
      const spoken =
        sc && sc.spoken && !placed && text.toLowerCase().includes(body.toLowerCase());
      if (spoken) placed = true;
      lines.push(spoken ? { text, ref: sc.reference } : { text });
    }
    // a verse shown on screen but not spoken as one line (or spoken across
    // several, as Mark 8:29 is) still belongs in the words, whole
    if (sc && !placed) lines.push({ text: sc.text, ref: sc.reference, shown: true });
  }
  return {
    slug,
    title: script.title,
    page: script.page,
    video: `${BLOB}/${slug}.mp4`,
    poster: `${BLOB}/${slug}-poster.jpg`,
    seconds: Math.round(timeline.length),
    translation: script.translation || "Berean Standard Bible",
    lines,
  };
});

const pages = {};
for (const f of films) {
  if (pages[f.page]) throw new Error(`two films claim ${f.page}: ${pages[f.page]} and ${f.slug}`);
  pages[f.page] = f.slug;
}

// The library: each film's series, and each series in watching order (the
// Explorer's films in the Explorer's own order, then the rest as they went
// live; the books of the Bible in the Bible's order).
const explorer = read("client/public/explorer/index.json").films;
const explorerAt = new Map(explorer.map((f, i) => [f.slug, i]));
const group = (f) => (f.page === `/study/explorer/watch/${f.slug}` ? explorer[explorerAt.get(f.slug)]?.group : undefined);
const books = new Set(read("client/public/bible/books.json").map((b) => b.slug));
const sensitive = read("client/src/data/sensitive-pages.json");
/**
 * The one line a card shows under a film's name, always the film's own text:
 * an Explorer film's own line (the one its page opens with), otherwise the
 * first sentences the film speaks, whole, up to about 140 characters.
 */
const firstWords = (f) => {
  const all = f.lines.filter((l) => !l.shown).map((l) => l.text).join(" ").replace(/\s+/g, " ");
  let out = "";
  for (const sentence of all.match(/[^.?!]+[.?!]+[”"’']?(?=\s|$)/g) ?? []) {
    if (out && (out + sentence).length > 140) break;
    out += sentence;
    if (out.trim().length >= 60) break;
  }
  return out.trim();
};
const lineOf = (f) => {
  const own = explorerAt.has(f.slug) && f.page === `/study/explorer/watch/${f.slug}` ? explorer[explorerAt.get(f.slug)].line : null;
  return (own?.older || own?.younger || firstWords(f)).trim();
};
const cards = films.map((f) => ({
  slug: f.slug,
  title: f.title,
  line: lineOf(f),
  page: f.page,
  seconds: f.seconds,
  series: seriesOf({ slug: f.slug, page: f.page, series: OWN_SERIES[f.slug], group: group(f) }, books),
  ...(isCarePage(f.page, sensitive) ? { care: true } : {}),
}));
// A film on a page that has a place in an ordered set sits where its page does: a book of the
// Bible (Genesis first), a lesson of the church history course, a doctrine of the Study Bible.
const bookOrder = read("client/public/bible/books.json").map((b) => b.slug);
const lessons = read("client/public/history/essays-index.json").essays.filter((e) => e.course).sort((a, b) => a.course - b.course);
const doctrines = read("client/public/bible/doctrines.json").doctrines;
const pageAt = new Map([
  ...lessons.map((e, i) => [`/theology/history/${e.slug}`, i]),
  ...doctrines.map((d, i) => [`/study/bible/doctrines/${d.id}`, i]),
]);
const bookAt = (c) => {
  const i = bookOrder.indexOf(explorer[explorerAt.get(c.slug)]?.book ?? c.page.split("/").pop());
  return i < 0 ? bookOrder.length : i;
};
/** [which run of the series, place in that run]: the Explorer's films, then pages in their set's order, then the rest as they went live. */
const place = (c) => (explorerAt.has(c.slug) ? [0, explorerAt.get(c.slug)] : pageAt.has(c.page) ? [1, pageAt.get(c.page)] : [2, LIVE.indexOf(c.slug)]);
const order = (a, b) => {
  if (a.series === "books" && bookAt(a) !== bookAt(b)) return bookAt(a) - bookAt(b);
  const [ta, na] = place(a);
  const [tb, nb] = place(b);
  return ta - tb || na - nb;
};
const library = {
  posters: BLOB,
  series: SERIES.map((s) => ({ ...s, films: cards.filter((c) => c.series === s.id).sort(order).map((c) => c.slug) })),
  films: cards,
};

// What a page needs to hold the film block's place before the film's own script arrives.
const heads = {
  films: Object.fromEntries(cards.map((c) => [c.slug, c.care ? [c.title, c.seconds, 1] : [c.title, c.seconds]])),
  series: library.series.map((s) => [s.id, s.name, s.films]),
};

const out = [
  ["client/src/data/narrated-films.json", JSON.stringify({ films }, null, 2) + "\n"],
  ["client/src/data/narrated-film-pages.json", JSON.stringify(pages, null, 2) + "\n"],
  ["client/src/data/narrated-film-library.json", JSON.stringify(library, null, 1) + "\n"],
  ["client/src/data/narrated-film-count.json", JSON.stringify({ films: films.length }) + "\n"],
  ["client/src/data/narrated-film-heads.json", JSON.stringify(heads) + "\n"],
];
let stale = 0;
for (const [file, text] of out) {
  const full = path.join(ROOT, file);
  const now = fs.existsSync(full) ? fs.readFileSync(full, "utf8") : null;
  if (now === text) continue;
  if (CHECK) {
    console.error(`stale: ${file} (run node scripts/build-narrated-films.mjs)`);
    stale++;
  } else {
    fs.writeFileSync(full, text);
    console.log(`wrote ${file}`);
  }
}
if (stale) process.exit(1);
console.log(`${films.length} narrated films${CHECK ? ", data files current" : ""}`);
